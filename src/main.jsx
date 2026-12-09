import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { IonApp, IonContent, IonPage, setupIonicReact } from '@ionic/react'
import '@ionic/react/css/core.css'
import './css/main.css'
import App from './App.jsx'

setupIonicReact()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <IonApp>
      <IonPage>
        <IonContent>
          <App />
        </IonContent>
      </IonPage>
    </IonApp>
  </StrictMode>,
)
