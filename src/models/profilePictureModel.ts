import mongoose, { Schema, Types } from "mongoose"

export interface ProfilePictureDoc {
  user: Types.ObjectId
  filename: string
  mimeType: "image/jpeg" | "image/png" | "image/webp"
  size: number
}

export const DOCUMENT_NAME = "ProfilePicture"
export const COLLECTION_NAME = "profilepictures"

const profilePictureSchema = new Schema<ProfilePictureDoc>(
  {
    user: {
      type: Schema.Types.ObjectId,
      required: true,
      unique: true,
      ref: "User",
    },
    filename: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
      enum: ["image/jpeg", "image/png", "image/webp"],
    },
    size: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "profile_picture",
  },
)

const ProfilePicture = mongoose.model(DOCUMENT_NAME, profilePictureSchema, COLLECTION_NAME)

export default ProfilePicture
