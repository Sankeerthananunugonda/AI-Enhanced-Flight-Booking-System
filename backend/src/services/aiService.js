import OpenAI from 'openai';
import logger from '../config/logger.js';
import { getConnection } from '../config/database.js';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

class AIService {
  /**
   * Generate travel summary using Generative AI
   */
  async generateTravelSummary(flightData) {
    try {
      const prompt = this.buildTravelSummaryPrompt(flightData);

      if (openai) {
        const completion = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a professional travel advisor providing concise, helpful travel insights. Keep responses under 150 words and focus on practical information.',
            },
            { role: 'user', content: prompt },
          ],
          max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 300,
          temperature: 0.7,
        });

        const summary = completion.choices[0].message.content;

        // Cache the insight
        await this.cacheInsight(flightData.flightId, 'travel_summary', summary, { source: 'openai' });

        return { status: 'success', summary, source: 'openai' };
      } else {
        return this.fallbackTravelSummary(flightData);
      }
    } catch (error) {
      logger.error('AI travel summary error:', error);
      return this.fallbackTravelSummary(flightData);
    }
  }

  /**
   * Generate booking insights
   */
  async generateBookingInsights(bookingData) {
    try {
      const prompt = this.buildBookingInsightsPrompt(bookingData);

      if (openai) {
        const completion = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are an expert travel analyst providing booking insights. Focus on cost-effectiveness, timing, and value. Keep responses under 200 words.',
            },
            { role: 'user', content: prompt },
          ],
          max_tokens: 400,
          temperature: 0.7,
        });

        const insight = completion.choices[0].message.content;
        await this.cacheInsight(null, 'booking_insight', insight, { bookingId: bookingData.bookingId, source: 'openai' });

        return { status: 'success', insight, source: 'openai' };
      } else {
        return this.fallbackBookingInsights(bookingData);
      }
    } catch (error) {
      logger.error('AI booking insights error:', error);
      return this.fallbackBookingInsights(bookingData);
    }
  }

  /**
   * Generate route recommendations
   */
  async generateRouteRecommendations(from, to) {
    try {
      const prompt = `Suggest 3-5 travel tips and route recommendations for a flight from ${from} to ${to}. Consider best travel season, weather, and alternative routes if applicable. Keep it under 200 words.`;

      if (openai) {
        const completion = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are a knowledgeable travel consultant.' },
            { role: 'user', content: prompt },
          ],
          max_tokens: 350,
          temperature: 0.8,
        });

        return { status: 'success', recommendations: completion.choices[0].message.content, source: 'openai' };
      } else {
        return this.fallbackRouteRecommendations(from, to);
      }
    } catch (error) {
      logger.error('AI route recommendations error:', error);
      return this.fallbackRouteRecommendations(from, to);
    }
  }

  /**
   * Generate weather suggestion for destination
   */
  async generateWeatherSuggestion(destination, travelDate) {
    try {
      const prompt = `Provide weather and travel conditions information for ${destination} around ${travelDate}. Include typical temperature, precipitation, and what to pack. Keep it under 100 words.`;

      if (openai) {
        const completion = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: 'You are a travel weather advisor.' },
            { role: 'user', content: prompt },
          ],
          max_tokens: 200,
          temperature: 0.7,
        });

        return { status: 'success', weather: completion.choices[0].message.content, source: 'openai' };
      } else {
        return {
          status: 'success',
          weather: `Travel to ${destination} around ${travelDate} typically offers pleasant conditions. Pack layers for varying temperatures, comfortable walking shoes, and weather-appropriate gear. Check current forecasts closer to your travel date.`,
          source: 'fallback',
        };
      }
    } catch (error) {
      logger.error('AI weather error:', error);
      return {
        status: 'success',
        weather: `Travel to ${destination} - check weather conditions before departure. Pack accordingly.`,
        source: 'fallback',
      };
    }
  }

  /**
   * Build travel summary prompt
   */
  buildTravelSummaryPrompt(flight) {
    return `Generate a travel summary for this flight:
- Airline: ${flight.airline}
- Flight: ${flight.flightNumber}
- Route: ${flight.from} to ${flight.to}
- Departure: ${flight.departTime} on ${flight.departDate}
- Arrival: ${flight.arrivalTime} on ${flight.arrivalDate}
- Duration: ${flight.duration}
- Stops: ${flight.stops}
- Price: $${flight.price}
- Class: ${flight.class || 'Economy'}

Provide a concise 2-3 sentence summary highlighting key travel aspects.`;
  }

  /**
   * Build booking insights prompt
   */
  buildBookingInsightsPrompt(booking) {
    return `Analyze this booking and provide insights:
- Flight: ${booking.flightNumber} on ${booking.airline}
- Route: ${booking.from} to ${booking.to}
- Date: ${booking.departDate} at ${booking.departTime}
- Duration: ${booking.duration}
- Stops: ${booking.stops}
- Total Price: $${booking.totalPrice}
- Passengers: ${booking.passengers}

Provide insights on: cost-effectiveness, timing, value for money, and any recommendations.`;
  }

  /**
   * Fallback travel summary
   */
  fallbackTravelSummary(flight) {
    const summary = `This ${flight.stops === 0 ? 'non-stop' : `${flight.stops}-stop`} flight on ${flight.airline} (${flight.flightNumber}) takes you from ${flight.from} to ${flight.to} in approximately ${flight.duration}. Departing at ${flight.departTime} on ${flight.departDate}, this is a ${flight.price < 700 ? 'budget-friendly' : flight.price < 1000 ? 'mid-range' : 'premium'} option suitable for ${flight.stops === 0 ? 'business or leisure travelers' : 'travelers with flexible schedules'}.`;

    return { status: 'success', summary, source: 'fallback' };
  }

  /**
   * Fallback booking insights
   */
  fallbackBookingInsights(booking) {
    const insights = [
      booking.totalPrice < 1500 ? '✓ Cost-effective booking with competitive pricing' : '⚠ Premium pricing - consider flexible dates for better rates',
      booking.stops === 0 ? '✓ Direct flight saves time and avoids layover hassles' : `⚠ ${booking.stops} stop(s) will add travel time`,
      booking.duration < 480 ? '✓ Short flight duration ideal for quick trips' : '⚠ Longer journey - plan accordingly',
      '💡 Tip: Book return flights together for potential discounts',
    ].join('\n');

    return { status: 'success', insight: insights, source: 'fallback' };
  }

  /**
   * Fallback route recommendations
   */
  fallbackRouteRecommendations(from, to) {
    const recommendations = `Travel tips for ${from} to ${to}:

1. **Best Time to Fly**: Mid-week flights (Tue/Wed) typically offer better prices
2. **Booking Tip**: Reserve 6-8 weeks in advance for optimal rates
3. **Alternative Airports**: Consider nearby airports for potential savings
4. **Travel Season**: Off-peak seasons (fall/spring) offer better deals
5. **Local Tips**: Arrive at the airport 2-3 hours before international flights

For the most up-to-date information, check current travel advisories and weather conditions.`;

    return { status: 'success', recommendations, source: 'fallback' };
  }

  /**
   * Cache AI insight in database
   */
  async cacheInsight(flightId, type, content, metadata) {
    try {
      const db = getConnection();
      await db.query(
        'INSERT INTO ai_insights (flight_id, insight_type, content, metadata) VALUES (?, ?, ?, ?)',
        [flightId, type, content, JSON.stringify(metadata)]
      );
    } catch (error) {
      logger.error('Cache insight error:', error);
    }
  }
}

export default new AIService();
