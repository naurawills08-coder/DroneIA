import { NextRequest, NextResponse } from "next/server";

// OpenWeatherMap API endpoint
const OPENWEATHER_API_URL = "https://api.openweathermap.org/data/2.5/weather";

// Wind direction helper
function getWindDirection(degrees: number): string {
    const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
}

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const lat = searchParams.get("lat");
        const lng = searchParams.get("lng");

        if (!lat || !lng) {
            return NextResponse.json(
                { success: false, error: "Latitude and longitude are required" },
                { status: 400 }
            );
        }

        const apiKey = process.env.OPENWEATHER_API_KEY;

        if (!apiKey) {
            // Return mock data if no API key is configured
            console.warn("OPENWEATHER_API_KEY not configured, returning mock weather data");
            return NextResponse.json({
                success: true,
                data: {
                    temperature: Math.floor(Math.random() * 15) + 15, // 15-30°C
                    humidity: Math.floor(Math.random() * 40) + 40, // 40-80%
                    windSpeed: Math.floor(Math.random() * 20) + 5, // 5-25 km/h
                    windDirection: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.floor(Math.random() * 8)],
                    description: ["Ciel dégagé", "Partiellement nuageux", "Nuageux", "Légère pluie"][Math.floor(Math.random() * 4)],
                    icon: "01d",
                    isMock: true
                }
            });
        }

        const response = await fetch(
            `${OPENWEATHER_API_URL}?lat=${lat}&lon=${lng}&appid=${apiKey}&units=metric&lang=fr`
        );

        if (!response.ok) {
            throw new Error(`OpenWeatherMap API error: ${response.status}`);
        }

        const data = await response.json();

        return NextResponse.json({
            success: true,
            data: {
                temperature: Math.round(data.main.temp),
                humidity: data.main.humidity,
                windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
                windDirection: getWindDirection(data.wind.deg || 0),
                description: data.weather[0]?.description || "N/A",
                icon: data.weather[0]?.icon || "01d",
                isMock: false
            }
        });

    } catch (error: any) {
        console.error("Weather API error:", error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
