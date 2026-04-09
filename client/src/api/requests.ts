export type UpsertUserResponse = {
  userId: number;
};

export async function fetchUserData(jwt: string): Promise<UpsertUserResponse | undefined> {
  try {
    const response = await fetch("/api/user", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwt}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    return data as UpsertUserResponse;
  } catch (error) {
    console.error("Error fetching user data:", error);
  }
}
