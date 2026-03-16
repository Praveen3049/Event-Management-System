'use server'

import { revalidatePath } from 'next/cache'

import { connectToDatabase } from '@/lib/database'
import User from '@/lib/database/models/user.model'
import Order from '@/lib/database/models/order.model'
import Event from '@/lib/database/models/event.model'
import { handleError } from '@/lib/utils'

import { CreateUserParams, UpdateUserParams } from '@/types'

import { currentUser, clerkClient } from '@clerk/nextjs'
import { cache } from 'react'

export async function syncUser() {
  try {
    const clerkUser = await currentUser()

    if (!clerkUser) return null

    await connectToDatabase()

    // Check if user already exists in MongoDB
    let user = await User.findOne({ clerkId: clerkUser.id })

    const primaryEmail = (clerkUser.emailAddresses && clerkUser.emailAddresses.length > 0)
      ? clerkUser.emailAddresses[0].emailAddress 
      : "";

    // Skip if we don't have an email (required by MongoDB schema)
    if (!primaryEmail) return null;

    const userData = {
      clerkId: clerkUser.id,
      email: primaryEmail,
      username: clerkUser.username || primaryEmail.split('@')[0],
      firstName: clerkUser.firstName || '',
      lastName: clerkUser.lastName || '',
      photo: clerkUser.imageUrl,
    }

    if (!user) {
      // Create new user if not found
      user = await User.create(userData)
    } else {
      // Optional: Update existing user if data has changed
      user = await User.findOneAndUpdate({ clerkId: clerkUser.id }, userData, { new: true })
    }

    // Always update Clerk public metadata with the MongoDB user ID to ensure session has it
    if (user && (!clerkUser.publicMetadata?.userId || clerkUser.publicMetadata.userId !== user._id.toString())) {
      await clerkClient.users.updateUserMetadata(clerkUser.id, {
        publicMetadata: {
          userId: user._id.toString()
        }
      })
    }

    return JSON.parse(JSON.stringify(user))
  } catch (error) {
    handleError(error)
  }
}

export async function createUser(user: CreateUserParams) {
  try {
    await connectToDatabase()

    const newUser = await User.create(user)
    return JSON.parse(JSON.stringify(newUser))
  } catch (error) {
    handleError(error)
  }
}

export const getUserByClerkId = cache(async (clerkId: string) => {
  try {
    await connectToDatabase()

    const user = await User.findOne({ clerkId })

    if (!user) return null
    return JSON.parse(JSON.stringify(user))
  } catch (error) {
    handleError(error)
  }
})

export async function getUserById(userId: string) {
  try {
    await connectToDatabase()

    const user = await User.findById(userId)

    if (!user) throw new Error('User not found')
    return JSON.parse(JSON.stringify(user))
  } catch (error) {
    handleError(error)
  }
}

export async function updateUser(clerkId: string, user: UpdateUserParams) {
  try {
    await connectToDatabase()

    const updatedUser = await User.findOneAndUpdate({ clerkId }, user, { new: true })

    if (!updatedUser) throw new Error('User update failed')
    return JSON.parse(JSON.stringify(updatedUser))
  } catch (error) {
    handleError(error)
  }
}

export async function deleteUser(clerkId: string) {
  try {
    await connectToDatabase()

    // Find user to delete
    const userToDelete = await User.findOne({ clerkId })

    if (!userToDelete) {
      throw new Error('User not found')
    }

    // Unlink relationships and delete associated data
    await Promise.all([
      // Delete all events organized by this user
      Event.deleteMany({ organizer: userToDelete._id }),

      // Update orders to remove the buyer reference
      Order.updateMany({ buyer: userToDelete._id }, { $unset: { buyer: 1 } }),
    ])

    // Delete user
    const deletedUser = await User.findByIdAndDelete(userToDelete._id)
    revalidatePath('/')

    return deletedUser ? JSON.parse(JSON.stringify(deletedUser)) : null
  } catch (error) {
    handleError(error)
  }
}
