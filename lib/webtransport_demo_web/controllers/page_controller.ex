defmodule WebtransportDemoWeb.PageController do
  use WebtransportDemoWeb, :controller

  def home(conn, _params) do
    render(conn, :home)
  end
end
