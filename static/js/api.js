export async function api(url, body) {
    const options = body && {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    };
    const response = await fetch(url, options);
    const data = await response.json();
    if (!response.ok || data?.success === false && !("returncode" in data))
        throw new Error(data.error || "Request failed.");
    return data;
}
