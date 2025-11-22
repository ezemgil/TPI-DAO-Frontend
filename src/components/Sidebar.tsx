import React from 'react'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Toolbar from '@mui/material/Toolbar'
import DashboardIcon from '@mui/icons-material/Dashboard'
import EventNoteIcon from '@mui/icons-material/EventNote'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import LocalHospitalIcon from '@mui/icons-material/LocalHospital'
import { useNavigate } from 'react-router-dom'

const drawerWidth = 240

export default function Sidebar() {
  const nav = useNavigate()
  return (
    <Drawer variant="permanent" sx={{ width: drawerWidth, [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box', mt: 8 } }}>
      <Toolbar />
      <List>
        <ListItem disablePadding>
          <ListItemButton onClick={() => nav('/') }>
            <ListItemIcon><DashboardIcon /></ListItemIcon>
            <ListItemText primary="Dashboard" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton onClick={() => nav('/turnos') }>
            <ListItemIcon><EventNoteIcon /></ListItemIcon>
            <ListItemText primary="Turnos" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton onClick={() => nav('/calendar') }>
            <ListItemIcon><CalendarMonthIcon /></ListItemIcon>
            <ListItemText primary="Calendario" />
          </ListItemButton>
        </ListItem>
        <ListItem disablePadding>
          <ListItemButton onClick={() => nav('/especialidades') }>
            <ListItemIcon><LocalHospitalIcon /></ListItemIcon>
            <ListItemText primary="Especialidades" />
          </ListItemButton>
        </ListItem>
      </List>
    </Drawer>
  )
}
