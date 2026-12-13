import { useEffect, useState } from 'react';
import Home from './components/Home';
import Editor from './components/Editor';
import Sky from './components/Sky';
import { CANVAS_FONTS } from './data/words';

function parseHash() {
  const m = location.hash.match(/^#\/board\/([\w-]+)(\/export)?/);
  return m ? { name: 'editor', id: m[1], exportOpen: !!m[2] } : { name: 'home' };
}

export default function App() {
  const [view, setView] = useState(parseHash);
  const [fontsReady, setFontsReady] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  useEffect(() => {
    const onHash = () => setView(parseHash());
    window.addEventListener('hashchange', onHash);
    const timeout = new Promise((r) => setTimeout(r, 2500));
    Promise.race([
      Promise.all(CANVAS_FONTS.flatMap((f) => [document.fonts.load(`40px "${f}"`), document.fonts.load(`600 40px "${f}"`)])),
      timeout,
    ]).finally(() => setFontsReady(true));
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const openBoard = (id, exportOpen = false) => { location.hash = `#/board/${id}${exportOpen ? '/export' : ''}`; };
  const goHome = (savedId) => { setLastSaved(savedId || null); location.hash = '#/'; };

  const editing = view.name === 'editor';
  let page;
  if (!editing) page = <Home onOpen={openBoard} lastSaved={lastSaved} />;
  else if (!fontsReady) page = <div className="loading" role="status">Spinning up your board…</div>;
  else page = <Editor key={view.id} boardId={view.id} startWithExport={view.exportOpen} onExit={goHome} />;

  return (
    <>
      <Sky soft={editing} />
      {page}
    </>
  );
}
