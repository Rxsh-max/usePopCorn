import { useState,useEffect } from "react";
import './index.css'
import StarRating from "./StarRating";

const apiKey = "e8341c25";
const average = (arr) =>
  arr.reduce((acc, cur, i, arr) => acc + cur / arr.length, 0);

export default function App() {
  const [query , setQuery] = useState('interstellar')
  const [watched, setWatched] = useState([]);
  const [movies, setMovies] = useState([]);
  const [isLoading , setIsLoading] = useState(false)
  const [error , setError] = useState('')
  const [selectedId,setSelectedId] = useState(null)
  
  function handleSelectedId(id){
    setSelectedId(selectedId=>id === selectedId ? null : id)
  }
  function closeSelectedId(){
    setSelectedId(null)
  }
  useEffect( function(){
    async function fetchMovies(){
    setIsLoading(true)
    setError('')
    try
   {const res = await fetch(`http://www.omdbapi.com/?apikey=${apiKey}&s=${query}`)
   if(!res.ok) throw new Error('Something went wrong with fetching Movies')
    const data = await res.json()
  
   if(data.Response==='False') throw new Error('Movie not Found')
     setMovies(data.Search)}
     catch (err){
      setError(err.message)
     }
     finally{
      setIsLoading(false)
     }} if(query.length<3){
      setMovies([])
      setError('')
      return;
     }
      
     fetchMovies();
     } ,[query])
  return (
    <>
      <Navbar>
        <NavInput query={query} setQuery={setQuery}/>
        <NavResults movies={movies}/>
      </Navbar>
      <Main>
       {/* // <Box element={<MovieList movies={movies}/>} /> */}
         <Box >
           {isLoading&&<Loader/>}
           {!isLoading&&!error&&<MovieList onSelected={handleSelectedId}  movies={movies}/>}
           {error&&<ErrorMessage message={error} />}
         </Box>
            <Box>{selectedId?<MovieDetais closeSelected={closeSelectedId} selectedId={selectedId}/>:<>
              <WatchedSummary watched={watched}/>
              <WatchedMovieList watched={watched}/>
              </>}
            </Box>
      </Main>
    </>
  );
}
function ErrorMessage({message}){
  return <p className="error">⛔{message}</p>
}
function Main({children})
{
 
 return <main className="main">
       {children}
    
       
      </main>
}

function MovieDetais({selectedId,closeSelected}){
        const [movie , setMovie] = useState('')
        const [isLoading,setIsLoading] = useState(false)

        const {
          Title : title,
          Year : year,
          Poster : poster,
          Runtime : runtime,
          imdbRating,
          Plot:plot,
          Released : released,
          Actors:actors,
          Director:director,
          Genre : genre,
        } = movie;

      useEffect(function(){
          async function getMovieDetails(){

            const res = await fetch(`http://www.omdbapi.com/?apikey=${apiKey}&i=${selectedId}`)
            setIsLoading(true)
            const data =await res.json()
            setMovie(data)
            setIsLoading(false)
          }
          getMovieDetails();

      },[selectedId])


      return  <div className="details">
        { isLoading ? <Loader/> : <>
        <header>
        <button className="btn-back" onClick={closeSelected}>
          &larr;
        </button>
        <img src={poster} alt={`poster of ${movie}`} />
        <div className="details-overview">
          <h2>{title}</h2>
          <p>
            {released} &bull; {runtime}
          </p>
          <p>{genre}</p>
          <p>
            <span>⭐</span>
            {imdbRating} IMDB Rating
          </p>
        </div>
        </header>
        <section>
          <div className="rating">
          <StarRating/>
          </div>
          <p><em>{plot}</em></p>
          <p>Starring : {actors}</p>
          <p>Directed By {director}</p>
          <p>&copy; {year}</p>
        </section>
        </>
 } </div>
}



function Loader(){
  return <p className="loader">Loading...</p>
}
function Navbar({children}){
   
  return <nav className="nav-bar">
        <Logo/>
        {children}
      </nav>

}
function Logo(){
return  <div className="logo">
          <span role="img">🍿</span>
          <h1>usePopcorn</h1>
        </div>
}
function NavInput({query,setQuery}){
  return  <input
          className="search"
          type="text"
          placeholder="Search movies..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
}
function NavResults({movies}){
  return <p className="num-results">
          Found <strong>{movies.length}</strong> results
        </p>
}
function Box({children}){
   const [isOpen, setIsOpen] = useState(true);
   
  return <div className="box">
          <button
            className="btn-toggle"
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? "–" : "+"}
          </button>
          {isOpen && children
           
          }
        </div>

}
function MovieList({movies,onSelected}){
  
 return  <ul className="list list-movies">
              {movies?.map((movie) => (
                <Movie onSelected={onSelected} movie={movie} key={movie.imdbID}/>
              ))}
            </ul>
}
function Movie({movie,onSelected}){
  return <li onClick={()=>onSelected(movie.imdbID)}>
                  <img src={movie.Poster} alt={`${movie.Title} poster`} />
                  <h3>{movie.Title}</h3>
                  <div>
                    <p>
                      <span>🗓</span>
                      <span>{movie.Year}</span>
                    </p>
                  </div>
                </li>
}

// function WatchedBox(){
 
//  
//   const [isOpen2, setIsOpen2] = useState(true);

 
//   return <div className="box">
//           <button
//             className="btn-toggle"
//             onClick={() => setIsOpen2((open) => !open)}
//           >
//             {isOpen2 ? "–" : "+"}
//           </button>
//           {isOpen2 && (
//             
//           )}
//         </div>
// }

function WatchedSummary({watched}){
   
   const avgImdbRating = average(watched.map((movie) => movie.imdbRating));
  const avgUserRating = average(watched.map((movie) => movie.userRating));
  const avgRuntime = average(watched.map((movie) => movie.runtime));
  return  <div className="summary">
                <h2>Movies you watched</h2>
                <div>
                  <p>
                    <span>#️⃣</span>
                    <span>{watched.length} movies</span>
                  </p>
                  <p>
                    <span>⭐️</span>
                    <span>{avgImdbRating}</span>
                  </p>
                  <p>
                    <span>🌟</span>
                    <span>{avgUserRating}</span>
                  </p>
                  <p>
                    <span>⏳</span>
                    <span>{avgRuntime} min</span>
                  </p>
                </div>
              </div>
}
function WatchedMovieList({watched}){
  return <ul className="list">
                {watched.map((movie) => (
                 <WatchedMovie movie={movie} key={movie.imdbID}/>
                ))}
              </ul>
}
function WatchedMovie({movie}){
  return  <li >
                    <img src={movie.Poster} alt={`${movie.Title} poster`} />
                    <h3>{movie.Title}</h3>
                    <div>
                      <p>
                        <span>⭐️</span>
                        <span>{movie.imdbRating}</span>
                      </p>
                      <p>
                        <span>🌟</span>
                        <span>{movie.userRating}</span>
                      </p>
                      <p>
                        <span>⏳</span>
                        <span>{movie.runtime} min</span>
                      </p>
                    </div>
                  </li>
}