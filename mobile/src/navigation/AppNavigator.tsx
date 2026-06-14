/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { MessageSquare, History, Award, User, Settings } from "lucide-react-native";

import ChatScreen from "../screens/ChatScreen";
import HistoryScreen from "../screens/HistoryScreen";
import SubscriptionScreen from "../screens/SubscriptionScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function DashboardTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: "#00f0ff",
        tabBarInactiveTintColor: "#626685",
        tabBarStyle: {
          backgroundColor: "#0d0e15",
          borderTopColor: "#1c1e2d",
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        headerStyle: {
          backgroundColor: "#0d0e15",
          borderBottomColor: "#1c1e2d",
        },
        headerTitleStyle: {
          color: "#ffffff",
          fontFamily: "sans-serif",
          fontWeight: "900",
          letterSpacing: 2,
        },
      }}
    >
      <Tab.Screen 
        name="ChatNode" 
        component={ChatScreen} 
        options={{
          title: "CHAT",
          tabBarIcon: ({ color, size }) => <MessageSquare color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="History" 
        component={HistoryScreen} 
        options={{
          title: "HISTORY",
          tabBarIcon: ({ color, size }) => <History color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="SaaS Tiers" 
        component={SubscriptionScreen} 
        options={{
          title: "TIERS",
          tabBarIcon: ({ color, size }) => <Award color={color} size={size} />,
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{
          title: "PROFILE",
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard" component={DashboardTabs} />
    </Stack.Navigator>
  );
}
