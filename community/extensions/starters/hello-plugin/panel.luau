--!nonstrict
-- The panel. It is drawn from ui.* pieces (rows, columns, labels, buttons) in Tourne Desktop's own look.

local function render()
  local count = noctalia.state.get("count") or 0
  panel.render(ui.column({ flexGrow = 1, gap = 8, padding = 14 }, {
    ui.row({ gap = 8, align = "center" }, {
      ui.glyph({ name = "hand-stop", size = 22, color = "primary" }),
      ui.label({ text = "Hello", fontSize = 15, fontWeight = "semibold", color = "on_surface" }),
    }),
    ui.label({ text = "The button was clicked " .. count .. " times.", color = "on_surface_variant" }),
    ui.row({ gap = 6 }, {
      ui.button({ text = "Add one", glyph = "plus", variant = "primary", flexGrow = 1, onClick = function()
        noctalia.state.set("count", count + 1)
      end }),
      ui.button({ text = "Start again", glyph = "refresh", variant = "ghost", flexGrow = 1, onClick = function()
        noctalia.state.set("count", 0)
      end }),
    }),
  }))
end

function onOpen(_context)
  render()
end

noctalia.state.watch("count", function() render() end)
