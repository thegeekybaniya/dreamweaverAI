
import { observer } from 'mobx-react-lite';
import { Header } from './components/header/Header';
import { BaseChat } from './components/chat/BaseChat';
import './styles/index.css';

export const App = observer(() => {
  return (
    <div className="h-screen flex flex-col bg-dreamweaver-elements-background-depth-1">
      <Header />
      <main className="flex-1 overflow-hidden">
        <BaseChat />
      </main>
    </div>
  );
});
