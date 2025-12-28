import { useState,useEffect, useRef } from "react";
import './index.css'
import StarRating from "./StarRating";

const apiKey = "e8341c25";
const average = (arr) => arr.length===0 ? 0 :
  arr.reduce((acc, cur, i, arr) => acc + cur / arr.length, 0);

export default function App() {
  const [query , setQuery] = useState('')
  // const [watched, setWatched] = useState([]);
  const [watched, setWatched] = useState(function(){  
      const storedValue = localStorage.getItem('watched')
      return storedValue?  JSON.parse(storedValue) : []
    });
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

  function handleAddWatched(movie){
     const watchedMovie = {
    imdbID: movie.imdbID ?? crypto.randomUUID(), // fallback
    Title: movie.title,
    Poster: movie.poster,
    imdbRating: Number(movie.imdbRating),
    userRating: Number(movie.userRating),
    runtime: Number(movie.runtime),
  };
      setWatched(watched=>[...watched,watchedMovie])
  }

  function handleDeleteWatched(id){
    setWatched(watched=>watched.filter(movie=>movie.imdbID!==id))
  }

  useEffect(function(){
    localStorage.setItem('watched',JSON.stringify(watched))
  },[watched])

  useEffect( function(){
    const controller = new AbortController();
    async function fetchMovies(){
    setIsLoading(true)
    setError('')
    try
   {const res = await fetch(`http://www.omdbapi.com/?apikey=${apiKey}&s=${query}`,{signal : controller.signal})
   if(!res.ok) throw new Error('Something went wrong with fetching Movies')
    const data = await res.json()
  
   if(data.Response==='False') throw new Error('Movie not Found')
     setMovies(data.Search)}
       
     catch (err){
      if(err.name!=="AbortError"){

        setError(err.message)
      }
     }
     finally{
      setIsLoading(false)
     }} if(query.length<3){
      setMovies([])
      setError('')
      return;
     }
      
     fetchMovies();
     return function()
     {
      controller.abort()
     }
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
            <Box>{selectedId?<MovieDetais watched={watched}
             closeSelected={closeSelectedId} selectedId={selectedId} 
               onAddWatched = {handleAddWatched}/>:
               <>
              <WatchedSummary watched={watched}/>
              <WatchedMovieList watched={watched} onDeleteWatch={handleDeleteWatched}
              />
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

function MovieDetais({selectedId,closeSelected,onAddWatched,watched}){
        const [movie , setMovie] = useState('')
        const [isLoading,setIsLoading] = useState(false)
        const [userRating,setUserRating] = useState('')
        const isWatched = watched.map(movie=>movie.imdbID).includes(selectedId)
        const watchedRatings = watched.find(movie=>movie.imdbID===selectedId)?.userRating;

          const countRef = useRef(null)

          useEffect(function(){
              if(userRating) countRef.current = countRef.current+1
          },[userRating])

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

        function handleAdd(){
          const newWatchedMovie = {
            imdbID : selectedId,
            title,
            year,
            poster,
            imdbRating:Number(imdbRating),
            runtime : Number(runtime.split(' ').at(0)),
            userRating,
            countRating: countRef.current,
          }

          onAddWatched(newWatchedMovie)
          closeSelected()
        }
      useEffect(function(){
          async function getMovieDetails(){
              setIsLoading(true)
            const res = await fetch(`http://www.omdbapi.com/?apikey=${apiKey}&i=${selectedId}`)
            
            const data =await res.json()
            setMovie(data)
            setIsLoading(false)
          }
          getMovieDetails();

      },[selectedId])

      useEffect(function(){
        if(!title) return
        document.title = `Movie | ${title}`
        return function(){
          document.title = 'usePopcorn'
        }
      },[title])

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
          {!isWatched?<>
          <StarRating size={24}
          maxRating={10}
          onSetRating={setUserRating}/>
          {userRating >0 &&
          (<button className="btn-add" onClick={handleAdd}>
           + Add to List
          </button>)}</>
        :
        <p>You Rated this Movie.{watchedRatings}⭐</p>}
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

          const inputRef = useRef(null)

          useEffect(function(){
            function callback(e){
              if(document.activeElement===inputRef.current) return
              if(e.code==='Enter'){
              inputRef.current.focus()
              setQuery('')
            }
            }

              document.addEventListener('keydown',callback)
              return ()=>document.addEventListener('keydown',callback)
          },[setQuery])


  return  <input
          className="search"
          type="text"
          placeholder="Search movies..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          ref={inputRef}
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
                    <span>{avgImdbRating.toFixed(2)}</span>
                  </p>
                  <p>
                    <span>🌟</span>
                    <span>{avgUserRating.toFixed(2)}</span>
                  </p>
                  <p>
                    <span>⏳</span>
                    <span>{avgRuntime} min</span>
                  </p>
                </div>
              </div>
}
function WatchedMovieList({watched,onDeleteWatch}){
  return <ul className="list" >
                {watched.map((movie) => (
                 <WatchedMovie movie={movie} onDeleteWatch={onDeleteWatch} key={movie.imdbID} />
                ))}
              </ul>
}
function WatchedMovie({movie , onDeleteWatch}){
  return  <li>
                    <img src={movie.Poster} alt={`${movie.Title} poster`} />
                    <h3>{movie.Title}</h3>
                    <div>
                      <p>
  <span>⭐️</span>
  <span>{movie.imdbRating?.toFixed(2) ?? "N/A"}</span>
</p>

<p>
  <span>🌟</span>
  <span>{movie.userRating?.toFixed(2) ?? "N/A"}</span>
</p>
                      <p>
                        <span>⏳</span>
                        <span>{movie.runtime} min</span>
                      </p>
                    <button className="btn-delete" onClick = {()=>onDeleteWatch(movie.imdbID)}>X</button>
                    </div>
                  </li>
}