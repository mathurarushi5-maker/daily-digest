# Icon System

**Package:** `@spectrum-web-components/icons-workflow`

## Import pattern

Import individual icon elements for tree-shaking:

```typescript
import '@spectrum-web-components/icons-workflow/icons/sp-icon-edit.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-add.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-checkmark.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-close.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-more.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-settings.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-search.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-copy.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-info.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-alert.js';
```

## Usage patterns

```html
<!-- In action-button slot -->
<sp-action-button label="Edit">
  <sp-icon-edit slot="icon"></sp-icon-edit>
</sp-action-button>

<!-- In button slot -->
<sp-button variant="accent">
  <sp-icon-add slot="icon"></sp-icon-add>
  Add item
</sp-button>

<!-- Standalone with accessible label -->
<sp-icon-checkmark label="Complete"></sp-icon-checkmark>

<!-- Standalone decorative (no label = aria-hidden) -->
<sp-icon-checkmark></sp-icon-checkmark>
```

## Accessibility

- Icon-only buttons MUST have a `label` attribute on the button
- Standalone meaningful icons should have a `label` attribute
- Decorative icons (no label) are automatically `aria-hidden`

## Naming convention

Icons follow kebab-case: `sp-icon-{name}`

For example, the icon named `filetext` becomes `sp-icon-filetext` as the element and `sp-icon-filetext.js` as the import.

## Available Spectrum 2 icons (complete list)

Use ONLY icons from this list. These are all the S2 icons available in `@spectrum-web-components/icons-workflow`:

abc, accessibility, add, addcircle, addcontent, alertdiamond, alerttriangle, alignbottom, aligncenter, alignleft, alignmiddle, alignright, aligntop, animation, animationno, app, apps, appsall, archive, arrowheadtool, artboard, aspectratio, asset, attach, audiowave, autoselectsubject, background, badgeverified, bell, bellrotated, betaapp, binoculars, blur, bookmark, brand, briefcase, brightnesscontrast, brush, bug, building, buildings, calendar, calendaradd, calendarday, calendaredit, calendarweek, callcenter, camera, cameraproperties, cancel, cclibrary, channel, chartbarvert, chartpie, charttrend, chat, checkbox, checkmark, checkmarkcircle, chevrondoubleleft, chevrondoubleright, chevrondown, chevronleft, chevronright, chevronup, circle, clock, clockpending, close, closecaptions, closecircle, cloud, cloudstatedisconnected, cloudstateerror, cloudstateinprogress, cloudstateonline, cloudstatepaused, cloudstatepending, cloudstateslowconnection, code, collection, color, colorfill, colorharmony, comment, commentcheckmark, commenthide, commentremove, commentshow, commenttext, community, compare, contextualtaskbar, contrast, copy, cornerradius, cornerradiusbottomleft, cornerradiusbottomright, cornerradiuseach, cornerradiustopleft, cornerradiustopright, crop, croprotate, cursorclick, cut, data, dataadd, datarefresh, datasettings, dataupload, delete, deviceall, devicedesktop, devicedesktopmobile, devicelaptop, devicemobile, devicemultiscreen, devicephone, devicetablet, directselect, discover, distributebottomedge, distributehorizontalcenter, distributeleftedge, distributerightedge, distributespacehorizontally, distributespacevertically, distributetopedge, distributeverticalcenter, download, draw, duplicate, edit, editno, education, effectborder, effects, email, emoji, enterprise, erase, export, exportto, exposure, eyedropper, feedback, file, fileadd, fileconvert, files, filetext, fileuser, filmstrip, filter, filters, findandreplace, flag, fliphorizontal, flipvertical, folder, folderadd, folderbreadcrumb, folderclock, foldermoveto, folderopen, foldersearch, fontpicker, fullscreen, fullscreenexit, gift, globegrid, gradient, gradienthorizontal, gradientradial, gridsandrulers, gridtypedots, gridtypelines, group, groupno, hand, heart, heartfilled, helpcircle, history, home, image, imageadd, imagebackgroundremove, images, import, infocircle, interaction, invert, invite, key, keyboard, lassoselect, layers, layout, leave, lightbulb, lighten, line, lineheight, link, linkvertical, listbulleted, listmultiselect, listnumbered, location, lock, lockopen, logo, magicwand, market, mask, maskdisable, maximize, mention, menuhamburger, microphone, microphoneoff, minimize, more, move, moviecamera, musicnote, namingorder, new, nudge, openin, order, orderbottom, orderonedown, orderoneup, ordertop, orientationlandscape, orientationportrait, paste, path, pattern, pause, pausecircle, penbrush, people, peoplegroup, percentage, pinoff, pinon, play, plugin, plugingear, polygon3, polygon4, polygon5, polygon6, preview, print, project, projectaddinto, projectcreate, promote, prompt, properties, prototyping, publish, publishno, radiobutton, rectanglehoriz, redo, refresh, removecircle, rename, replace, reportabuse, resize, revert, reviewlink, ribbon, rocketquickactions, rotateccw, rotatecw, rotateorientation, ruler, saturation, savefloppy, search, select, selectallitems, selectandmove, selectmulti, selectno, selectnone, selectrectangle, send, settings, shapes, share, shareandroid, shoppingcart, shuffle, similar, slideshow, slowconnectioncircle, socialnetwork, sort, sortdown, sortup, speedfast, stampclone, star, starfilled, stepbackward, stepforward, stickynote, strokedotted, strokesolid, strokewidth, switch, switchvertical, table, tag, target, temperature, template, text, textadd, textaligncenter, textalignjustify, textalignjustifylastcenter, textalignjustifylastleft, textalignjustifylastright, textalignleft, textalignright, textbold, textcapsall, textcapssmall, texthighlight, textincrease, textitalic, textnumbers, textparagraph, textreplacecomment, textsize, textstrikethrough, textsubscript, textsuperscript, textunderline, textvariablefontsettings, thumbdown, thumbup, toggle, tools, touchonefingerswipeleftright, transcript, transformdistort, transformgeneric, transformperspective, transformskew, transformwarp, translate, tutorials, undo, unlink, unlinkhoriz, unlinkvertical, upload, uploadtocloud, user, useradd, useravatar, useravatarcursor, useredit, userfollowing, usergroup, userlock, usersettings, userslock, vectordraw, video, viewgrid, viewgridfluid, viewlist, viewtransparency, visibility, visibilityoff, volumeoff, volumeone, volumetwo, webnavbar, webpage, zoomin, zoomout

### Quick reference by category

**Navigation:** home, apps, appsall, discover, menu hamburger, chevrondown/up/left/right, chevrondoubleleft/right, arrowheadtool
**Files:** file, fileadd, fileconvert, files, filetext, fileuser, folder, folderadd, folderopen, foldersearch, foldermoveto, folderbreadcrumb, folderclock
**Actions:** add, edit, delete, copy, paste, cut, duplicate, undo, redo, refresh, download, upload, export, import, save floppy, send, share
**Media:** image, imageadd, images, video, camera, moviecamera, play, pause, stepforward, stepbackward, filmstrip, audiowave, musicnote
**UI:** search, filter, sort, settings, more, close, checkmark, cancel, fullscreen, fullscreenexit, maximize, minimize, visibility, visibilityoff
**Communication:** chat, comment, email, bell, mention, feedback, invite
**Users:** user, useradd, useravatar, useredit, usergroup, people, peoplegroup, community
**Status:** checkmarkcircle, closecircle, alerttriangle, alertdiamond, infocircle, helpcircle, clock, clockpending, bug
**Design:** brush, draw, eyedropper, color, colorfill, gradient, layers, text, textbold, textitalic, crop, resize, rotatecw, rotateccw
**Data:** data, dataadd, datarefresh, datasettings, chartbarvert, chartpie, charttrend, table
