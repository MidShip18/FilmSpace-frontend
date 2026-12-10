
import "../App.css";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ContentCard from "../components/ContentCard.jsx";

function Home() {
    const location = useLocation();
    const navigate = useNavigate();

    const [movies, setMovies] = useState([]);
    const [series, setSeries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [hindiMovies, setHindiMovies] = useState([]);
    const [actionMovies, setActionMovies] = useState([]);
    const [comedyMovies, setComedyMovies] = useState([]);
    const [horrorMovies, setHorrorMovies] = useState([]);
    const [romanceMovies, setRomanceMovies] = useState([]);
    const [sciFiMovies, setSciFiMovies] = useState([]);
    const [activeFeaturedIndex, setActiveFeaturedIndex] = useState(0);

    const safeFeaturedIndex =
        movies.length > 0 ? activeFeaturedIndex % movies.length : 0;

    // Search results are passed from the shared Navbar.
    const searchResults = location.state?.searchResults;
    const searchText = location.state?.searchText || "";
    const isSearchPage = Array.isArray(searchResults);
    const hasSearchResults = isSearchPage && searchResults.length > 0;

useEffect(() => {
    const fetchHindiMovies = async () => {
        try {
            const response = await fetch(
                `${import.meta.env.VITE_API_URL}/api/movies/hindi`
            );

            if (!response.ok) {
                throw new Error("Failed to fetch Hindi movies");
            }

            const data = await response.json();

            setHindiMovies(
                Array.isArray(data) ? data : data.results || []
            );
        } catch (error) {
            console.error("Error fetching Hindi movies:", error);
        }
    };

    fetchHindiMovies();
}, []);

useEffect(() => {
    const fetchGenreMovies = async () => {
        try {
            const baseUrl = import.meta.env.VITE_API_URL;

            const [
                actionResponse,
                comedyResponse,
                horrorResponse,
                romanceResponse,
                sciFiResponse
            ] = await Promise.all([
                fetch(`${baseUrl}/api/movies/genre/28`),
                fetch(`${baseUrl}/api/movies/genre/35`),
                fetch(`${baseUrl}/api/movies/genre/27`),
                fetch(`${baseUrl}/api/movies/genre/10749`),
                fetch(`${baseUrl}/api/movies/genre/878`)
            ]);

            const responses = [
                actionResponse,
                comedyResponse,
                horrorResponse,
                romanceResponse,
                sciFiResponse
            ];

            if (responses.some(response => !response.ok)) {
                throw new Error("Failed to fetch genre movies");
            }

            const [
                actionData,
                comedyData,
                horrorData,
                romanceData,
                sciFiData
            ] = await Promise.all(
                responses.map(response => response.json())
            );

            setActionMovies(
                Array.isArray(actionData) ? actionData : actionData.results || []
            );

            setComedyMovies(
                Array.isArray(comedyData) ? comedyData : comedyData.results || []
            );

            setHorrorMovies(
                Array.isArray(horrorData) ? horrorData : horrorData.results || []
            );

            setRomanceMovies(
                Array.isArray(romanceData) ? romanceData : romanceData.results || []
            );

            setSciFiMovies(
                Array.isArray(sciFiData) ? sciFiData : sciFiData.results || []
            );

        } catch (error) {
            console.error("Error fetching genre movies:", error);
        }
    };

    fetchGenreMovies();
}, []);

    useEffect(() => {

        const loadTrendingContent = async () => {
            setLoading(true);
            setError("");

            try {
                const [movieResponse, seriesResponse] = await Promise.all([
                    fetch(`${import.meta.env.VITE_API_URL}/api/movies/trending`),
                    fetch(`${import.meta.env.VITE_API_URL}/api/series/trending`)
                ]);

                // Log only after both responses have been initialized.
                console.log("Movie response status:", movieResponse.status);
                console.log("Series response status:", seriesResponse.status);

                if (!movieResponse.ok || !seriesResponse.ok) {
                    throw new Error(
                        `Request failed: movies=${movieResponse.status}, series=${seriesResponse.status}`
                    );
                }

                const movieData = await movieResponse.json();
                const seriesData = await seriesResponse.json();

                console.log("Movie data:", movieData);
                console.log("Series data:", seriesData);

                setMovies(
                    Array.isArray(movieData)
                        ? movieData
                        : movieData.results || []
                );

                setSeries(
                    Array.isArray(seriesData)
                        ? seriesData
                        : seriesData.results || []
                );
            } catch (err) {
                console.error("Failed to load trending content:", err);
                setError(err.message || "Unable to load movies and TV shows.");
            } finally {
                setLoading(false);
            }
        };


        loadTrendingContent();

        
    }, []);

    // Rotate the featured movie automatically.
    useEffect(() => {
        if (movies.length <= 1) return;

        const intervalId = setInterval(() => {
            setActiveFeaturedIndex((currentIndex) =>
                (currentIndex + 1) % movies.length
            );
        }, 10000); // 10 seconds

        return () => clearInterval(intervalId);
    }, [movies.length]);

    const showPreviousFeatured = () => {
        setActiveFeaturedIndex((currentIndex) =>
            currentIndex === 0 ? movies.length - 1 : currentIndex - 1
        );
    };

    const showNextFeatured = () => {
        setActiveFeaturedIndex((currentIndex) =>
            (currentIndex + 1) % movies.length
        );
    };

    if (loading) {
        return (
            <main className="home-page">
                <p className="home-status">Loading movies and TV shows...</p>
            </main>
        );
    }

    if (error) {
        return (
            <main className="home-page">
                <p className="home-error">{error}</p>
                <button
                    className="home-retry-button"
                    onClick={() => window.location.reload()}
                >
                    Try again
                </button>
            </main>
        );
    }

    return (
        <main className="home-page">
            {isSearchPage ? (
                <>
                    <h2 className="section-title">
                        {hasSearchResults
                            ? `Search results for "${searchText}"`
                            : `No results found for "${searchText}"`}
                    </h2>

                    {hasSearchResults ? (
                        <div className="content-grid">
                            {searchResults.map((item) => (
                                <ContentCard
                                    key={`${item.type}-${item.id}`}
                                    content={item}
                                    type={item.type}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="home-status">
                            Try another title using the search bar above.
                        </p>
                    )}

                </>
            ) : (
                <>
                    {movies.length > 0 && (() => {
                        const featuredMovie = movies[safeFeaturedIndex];
                        const featuredType =
                            featuredMovie.media_type === "tv" ? "series" : "movie";

                        return (
                            <section
                                className="featured-hero"
                                style={{
                                    "--featured-backdrop": featuredMovie.backdrop_path
                                        ? `url(https://image.tmdb.org/t/p/original${featuredMovie.backdrop_path})`
                                        : "none"
                                }}
                            >
                                <div className="featured-hero-shade" />
                                <div className="featured-hero-content" key={featuredMovie.id}>
                                    <p className="featured-eyebrow">
                                        FEATURED {safeFeaturedIndex + 1} / {movies.length}
                                    </p>
                                    <h1>{featuredMovie.title || featuredMovie.name}</h1>

                                    <div className="featured-meta">
                                        <span>
                                            {featuredMovie.vote_average
                                                ? `★ ${featuredMovie.vote_average.toFixed(1)}`
                                                : "Not rated"}
                                        </span>
                                        <span>
                                            {(featuredMovie.release_date ||
                                                featuredMovie.first_air_date ||
                                                "").slice(0, 4)}
                                        </span>
                                        <span>
                                            {featuredType === "series" ? "TV Show" : "Movie"}
                                        </span>
                                    </div>

                                    <p className="featured-overview">
                                        {featuredMovie.overview ||
                                            "Discover this title on FilmSpace."}
                                    </p>

                                    <div className="featured-actions">
                                        <button
                                            type="button"
                                            className="featured-primary-button"
                                            onClick={() =>
                                                navigate(
                                                    `/details/${featuredType}/${featuredMovie.id}`
                                                )
                                            }
                                        >
                                            More info
                                        </button>

                                        {movies.length > 1 && (
                                            <div className="featured-navigation">
                                                <button
                                                    type="button"
                                                    className="featured-nav-button"
                                                    onClick={showPreviousFeatured}
                                                    aria-label="Previous movie"
                                                >
                                                    &#8592;
                                                </button>

                                                <div className="featured-dots">
                                                    {[0, 1, 2].map((dot) => {
                                                        const groupSize = Math.ceil(movies.length / 3);
                                                        const activeDot = Math.min(
                                                            2,
                                                            Math.floor(safeFeaturedIndex / groupSize)
                                                        );

                                                        return (
                                                            <button
                                                                key={dot}
                                                                type="button"
                                                                className={`featured-dot ${
                                                                    activeDot === dot ? "active" : ""
                                                                }`}
                                                                onClick={() =>
                                                                    setActiveFeaturedIndex(
                                                                        Math.min(dot * groupSize, movies.length - 1)
                                                                    )
                                                                }
                                                                aria-label={`Go to featured group ${dot + 1}`}
                                                            />
                                                        );
                                                    })}
                                                </div>

                                                <button
                                                    type="button"
                                                    className="featured-nav-button"
                                                    onClick={showNextFeatured}
                                                    aria-label="Next movie"
                                                >
                                                    &#8594;
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </section>
                        );
                    })()}

                    <h2 className="section-title">Trending Movies</h2>

                    {movies.length > 0 ? (
                        <div className="content-grid">
                            {movies.map((movie) => (
                                <ContentCard
                                    key={`movie-${movie.id}`}
                                    content={movie}
                                    type="movie"
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="home-status">
                            No trending movies are available right now.
                        </p>
                    )}

                    <h2 className="section-title">Trending TV Shows</h2>

                    {series.length > 0 ? (
                        <div className="content-grid">
                            {series.map((show) => (
                                <ContentCard
                                    key={`series-${show.id}`}
                                    content={show}
                                    type="series"
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="home-status">
                            No trending TV shows are available right now.
                        </p>
                    )}

                    <h2 className="section-title">Hindi Movies</h2>

                    {hindiMovies.length > 0 ? (
                        <div className="content-grid">
                            {hindiMovies.map((movie) => (
                                <ContentCard
                                    key={`hindi-${movie.id}`}
                                    content={movie}
                                    type="movie"
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="home-status">
                            No Hindi movies are available right now.
                        </p>
                    )}

                    {/* Action Movies */}
                    <h2 className="section-title">Action Movies</h2>
                    <div className="content-grid">
                        {actionMovies.map(movie => (
                            <ContentCard
                                key={`action-${movie.id}`}
                                content={movie}
                                type="movie"
                            />
                        ))}
                    </div>

                    {/* Comedy Movies */}
                    <h2 className="section-title">Comedy Movies</h2>
                    <div className="content-grid">
                        {comedyMovies.map(movie => (
                            <ContentCard
                                key={`comedy-${movie.id}`}
                                content={movie}
                                type="movie"
                            />
                        ))}
                    </div>

                    {/* Horror Movies */}
                    <h2 className="section-title">Horror Movies</h2>
                    <div className="content-grid">
                        {horrorMovies.map(movie => (
                            <ContentCard
                                key={`horror-${movie.id}`}
                                content={movie}
                                type="movie"
                            />
                        ))}
                    </div>

                    {/* Romance Movies */}
                    <h2 className="section-title">Romance Movies</h2>
                    <div className="content-grid">
                        {romanceMovies.map(movie => (
                            <ContentCard
                                key={`romance-${movie.id}`}
                                content={movie}
                                type="movie"
                            />
                        ))}
                    </div>

                    {/* Sci-Fi Movies */}
                    <h2 className="section-title">Sci-Fi Movies</h2>
                    <div className="content-grid">
                        {sciFiMovies.map(movie => (
                            <ContentCard
                                key={`scifi-${movie.id}`}
                                content={movie}
                                type="movie"
                            />
                        ))}
                    </div>
                </>
            )}
        </main>
    );
}

export default Home;
