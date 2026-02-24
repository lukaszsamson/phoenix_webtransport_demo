defmodule WebtransportDemoWeb.UserSocket do
  use Phoenix.Socket

  channel "wt:*", WebtransportDemoWeb.WebTransportChannel

  @impl true
  def connect(params, socket, connect_info) do
    auth_token = if is_map(connect_info), do: connect_info[:auth_token], else: nil
    token = params["token"] || auth_token
    {:ok, assign(socket, :token, token)}
  end

  @impl true
  def id(_socket), do: nil
end
