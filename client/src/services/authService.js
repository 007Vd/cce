import axios from "axios";

import { API_BASE_URL }
  from "../constants/api";

export async function loginUser(
  username,
  password
) {

  const res = await axios.post(
    `${API_BASE_URL}/api/auth/login`,
    {
      username,
      password,
    }
  );

  return res.data;
}

export async function registerUser(
  username,
  password
) {

  const res = await axios.post(
    `${API_BASE_URL}/api/auth/register`,
    {
      username,
      password,
    }
  );

  return res.data;
}