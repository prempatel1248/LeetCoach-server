export type Message = {
    role: "user" | "ai",
    parts: [{
        text: string
    }]
}