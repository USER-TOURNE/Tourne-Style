--!nonstrict
-- The bar button. Tourne Desktop runs this file when the plugin starts and calls the functions below
-- (onClick, onRightClick, onConfigChanged) when they happen. Save the file and it reloads (Studio's Make page).

-- A setting's value, or a default when it isn't set yet.
local function cfg(key, default)
  local v = noctalia.getConfig(key)
  if v == nil then return default end
  return v
end

-- Draw the button from the count kept in the plugin's shared state (the panel sees the same state).
local function show()
  local count = noctalia.state.get("count") or 0
  barWidget.setGlyph("hand-stop")                       -- an icon on the bar
  barWidget.setText(cfg("greeting", "Hello") .. " " .. count)
  barWidget.setTooltip("Clicked " .. count .. " times\nClick: add · Right-click: open the panel")
end

function onClick()
  local count = noctalia.state.get("count") or 0
  noctalia.state.set("count", count + cfg("step", 1))   -- the watcher below redraws
end

function onRightClick()
  noctalia.togglePanel("your-github-name/hello:panel")  -- your id, then ":" and the panel's id
end

function onConfigChanged()
  show()                                                -- a setting changed in Studio: draw again
end

noctalia.state.watch("count", function() show() end)
show()
