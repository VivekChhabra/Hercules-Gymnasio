package com.example.gymnasio.service;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Description;

import java.util.function.Function;

@Configuration
public class GymnasioService {

    @Bean
    @Description("Get current weather for a location")
    public Function<WeatherRequest, WeatherResponse> weatherFunction() {
        return request -> {
            // In real app, call a weather API
            double temp = request.location().toLowerCase().contains("amsterdam") ? 18.5 : 22.0;
            return new WeatherResponse(temp, "°C", "Partly cloudy");
        };
    }

    public record WeatherRequest(String location, String unit) {}
    public record WeatherResponse(double temperature, String unit, String condition) {}
}
