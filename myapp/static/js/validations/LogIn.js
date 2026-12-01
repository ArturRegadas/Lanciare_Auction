export function login_validation(username, password, notRobot, message) {
  if (!username || !password) {
    message.innerHTML = "Fill in all fields.";
    return false;
  }

  if (!notRobot) {
    message.innerHTML = "Confirm that you are not a robot.";
    return false;
  }

  return true;
}
