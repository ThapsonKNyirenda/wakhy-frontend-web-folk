import ProfileView from "@/components/dashboard/profile/ProfileView";
import { userService } from "@/services/user.service";
import { User } from "@/types";

export default async function ProfilePage() {
    let user: User | null = null;
    let errorMessage: string | undefined;

    try {
        user = await userService.getUserProfile();
    } catch (error) {
        errorMessage = error instanceof Error ? error.message : "Could not load your profile.";
    }

    return <ProfileView initialProfile={user} errorMessage={errorMessage} />;
}
