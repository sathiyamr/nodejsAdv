import { vi, type Mock } from "vitest"
import mongoose from "mongoose"

export const DOCUMENT_NAME = "ProfilePicture"
export const COLLECTION_NAME = "profilepictures"

export const PROFILE_PICTURE_MOCK = {
  _id: new mongoose.Types.ObjectId("673cf123456789abcdef0123"),
  user: new mongoose.Types.ObjectId("673cf123456789abcdef0124"),
  filename: "Sathiya",
  mimeType: "image/jpeg",
  size: 12,
}

interface MockProfilePictureModel {
  findOne: Mock
  create: Mock
}

const ProfilePicture: MockProfilePictureModel = {
  findOne: vi.fn().mockReturnValue({
    select: vi.fn().mockResolvedValue(null),
  }),
  create: vi.fn(),
}

export default ProfilePicture
