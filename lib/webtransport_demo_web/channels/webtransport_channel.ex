defmodule WebtransportDemoWeb.WebTransportChannel do
  use WebtransportDemoWeb, :channel

  @tick_interval_ms 10_000

  @impl true
  def join("wt:lobby", params, socket) do
    schedule_tick()

    reply = %{
      joined: true,
      params: params,
      transport: socket.transport,
      token: socket.assigns[:token]
    }

    {:ok, reply, socket}
  end

  @impl true
  def handle_in("ping", payload, socket) do
    push(socket, "server_echo", payload)
    {:reply, {:ok, %{echo: payload}}, socket}
  end

  @impl true
  def handle_info(:server_tick, socket) do
    push(socket, "server_echo", %{
      message: "periodic server broadcast",
      sent_at: DateTime.utc_now() |> DateTime.to_iso8601()
    })

    schedule_tick()
    {:noreply, socket}
  end

  defp schedule_tick do
    Process.send_after(self(), :server_tick, @tick_interval_ms)
  end
end
