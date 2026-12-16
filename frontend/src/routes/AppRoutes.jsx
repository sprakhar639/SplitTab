import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import ComingSoon from "../shared/components/ComingSoon";
import { homePath } from "../config/features";
import FeatureGate from "../shared/components/FeatureGate";
import AppLayout from "../layouts/AppLayout";
import AuthLayout from "../layouts/AuthLayout";

import Login from "../features/auth/pages/Login";
import Register from "../features/auth/pages/Register";
import LegalPage from "../features/legal/pages/LegalPage";
import ForgotPassword from "../features/auth/pages/ForgotPassword";
import ResetPassword from "../features/auth/pages/ResetPassword";

import Dashboard from "../features/dashboard/pages/Dashboard";
import Groups from "../features/groups/pages/Groups";
import GroupDetails from "../features/groups/pages/GroupDetails";
import GroupLayout from "../features/groups/pages/GroupLayout";
import GroupOverview from "../features/groups/pages/GroupOverview";
import GroupSettings from "../features/groups/pages/GroupSettings";

import Expenses from "../features/expenses/pages/Expenses";
import AddExpense from "../features/expenses/pages/AddExpense";
import ExpenseDetails from "../features/expenses/pages/ExpenseDetails";

import Balances from "../features/balances/pages/Balances";

import Settlements from "../features/settlements/pages/Settlements";
import SettlementsOverview from "../features/settlements/pages/SettlementsOverview";

import Assistant from "../features/assistant/pages/Assistant";
import Notifications from "../features/notifications/pages/Notifications";
import Reminders from "../features/reminders/pages/Reminders";
import Integrations from "../features/integrations/pages/Integrations";
import Profile from "../features/profile/pages/Profile";

// Wraps a page so it disappears when its flag in config/features.js is false.
function Gated({ feature, children }) {
  return (
    <FeatureGate feature={feature} variant="page">
      {children}
    </FeatureGate>
  );
}

// Old URLs keep working: /expenses → /activity, /settlements → /balances.
function RedirectTo({ to }) {
  const { search } = useLocation();

  return <Navigate to={{ pathname: to, search }} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/privacy"
        element={
          <Gated feature="legalPages">
            <LegalPage page="privacy" />
          </Gated>
        }
      />
      <Route
        path="/terms"
        element={
          <Gated feature="legalPages">
            <LegalPage page="terms" />
          </Gated>
        }
      />
      <Route
        path="/support"
        element={
          <Gated feature="legalPages">
            <LegalPage page="support" />
          </Gated>
        }
      />

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route
          path="/register"
          element={
            <Gated feature="registration">
              <Register />
            </Gated>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <Gated feature="forgotPassword">
              <ForgotPassword />
            </Gated>
          }
        />
        <Route
          path="/reset-password"
          element={
            <Gated feature="forgotPassword">
              <ResetPassword />
            </Gated>
          }
        />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route
            path="/dashboard"
            element={
              <Gated feature="dashboard">
                <Dashboard />
              </Gated>
            }
          />

          <Route
            path="/groups"
            element={
              <Gated feature="groups">
                <Groups />
              </Gated>
            }
          />

          <Route
            path="/activity"
            element={
              <FeatureGate feature="expenseHistory" variant="page">
                <Expenses />
              </FeatureGate>
            }
          />

          <Route path="/expenses" element={<RedirectTo to="/activity" />} />

          <Route
            path="/balances"
            element={
              <FeatureGate feature="peopleBalances" variant="page">
                <SettlementsOverview />
              </FeatureGate>
            }
          />

          <Route path="/settlements" element={<RedirectTo to="/balances" />} />

          <Route
            path="/help"
            element={
              <FeatureGate feature="help" variant="page">
                <ComingSoon feature="help" variant="page" />
              </FeatureGate>
            }
          />

          <Route
            path="/munshi-ai"
            element={
              <FeatureGate feature="assistant" variant="page">
                <Assistant />
              </FeatureGate>
            }
          />

          <Route
            path="/assistant"
            element={<Navigate to="/munshi-ai" replace />}
          />

          <Route
            path="/reminders"
            element={
              <FeatureGate feature="reminders" variant="page">
                <Reminders />
              </FeatureGate>
            }
          />

          <Route
            path="/integrations"
            element={
              <FeatureGate feature="integrations" variant="page">
                <Integrations />
              </FeatureGate>
            }
          />

          <Route
            path="/notifications"
            element={
              <Gated feature="notifications">
                <Notifications />
              </Gated>
            }
          />

          <Route
            path="/profile"
            element={
              <Gated feature="profile">
                <Profile />
              </Gated>
            }
          />

          {/* Shared group layout: remains mounted during group navigation */}
          <Route path="/groups/:groupId" element={<GroupLayout />}>
            <Route index element={<GroupOverview />} />

            <Route path="expenses" element={<GroupDetails />} />

            <Route
              path="members"
              element={
                <Gated feature="groupMembers">
                  <GroupDetails tab="members" />
                </Gated>
              }
            />

            <Route
              path="settings"
              element={
                <Gated feature="groupSettings">
                  <GroupSettings />
                </Gated>
              }
            />

            <Route
              path="expenses/new"
              element={
                <Gated feature="addExpense">
                  <AddExpense />
                </Gated>
              }
            />

            <Route
              path="expenses/:expenseId"
              element={
                <FeatureGate feature="expenseHistory" variant="page">
                  <ExpenseDetails />
                </FeatureGate>
              }
            />

            <Route
              path="balances"
              element={
                <Gated feature="groupBalances">
                  <Balances />
                </Gated>
              }
            />

            <Route
              path="settle"
              element={
                <Gated feature="settleUp">
                  <Settlements />
                </Gated>
              }
            />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={homePath()} replace />} />
    </Routes>
  );
}
