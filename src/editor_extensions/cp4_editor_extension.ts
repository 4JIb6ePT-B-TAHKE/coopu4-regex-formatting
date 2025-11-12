import { RangeSetBuilder, Facet, Extension } from '@codemirror/state';
import { stringify } from 'flatted';
import Cp4RegexFormattingPlugin from '../main';
import { RegExpCursor } from "@codemirror/search";
import {
    ViewUpdate,
    PluginValue,
    EditorView,
    ViewPlugin,
    DecorationSet,
    Decoration,
    PluginSpec,
} from '@codemirror/view';

class Cp4ViewPluginValue implements PluginValue {
    decorations: DecorationSet;

    constructor(view: EditorView) {
        this.decorations = this.buildDecorations(view);
    }

    update(update: ViewUpdate) {
        // console.log(`PluginView update ${update.docChanged} - ${update.viewportChanged}`);
        if (update.docChanged || update.viewportChanged) {
            this.decorations = this.buildDecorations(update.view);
        }
    }

    destroy() { }

    buildDecorations(view: EditorView): DecorationSet {
        const rangeSetBuilder = new RangeSetBuilder<Decoration>();
        const cp4Plugin = view.state.facet(cp4RegexFormattingPluginFacet);
        console.log(`buildDecorations`);

        const createdUnsortedDecorations: { from: number, to: number, decoration: Decoration }[] = [];

        for (const visibleRange of view.visibleRanges) {
            // console.log(`visibleRange: ${stringify(visibleRange)}`);
            for (const formattingRule of cp4Plugin.settings.formattingRules) {
                console.log(`view.state.doc: ${view.state.doc.toString()}`);
                
                // for (const documentLine in view.state.doc.iterLines()){
                //     console.log(`documentLine:${documentLine.toString()}}`);
                // }
                const regexCursor = new RegExpCursor(view.state.doc, formattingRule.regex, {}, visibleRange.from, visibleRange.to);
                for (const regexFound of regexCursor) {
                    console.log(`regexFound: ${regexFound.from} to ${regexFound.to}: ${regexFound.match[0]}`);
                    // console.log(`match length:${regexFound.match.length}`);
                    if (regexFound.match[0].length == 0) continue;

                    let fromPositionToMark = regexFound.from;
                    // Adjust from position.
                    // Remove whitespaces from matching text.
                    const preceedingWhitespacesMatch = regexFound.match[0].match('^\\s+');
                    // console.log(`preceedingWhitespacesMatch:'${preceedingWhitespacesMatch?.[0]}'`);
                    fromPositionToMark += preceedingWhitespacesMatch ? preceedingWhitespacesMatch[0].length : 0;

                    createdUnsortedDecorations.push(
                        {
                            from: fromPositionToMark,
                            to: regexFound.to,
                            decoration: Decoration.mark({ 
                                class: formattingRule.cssClass,
                            })
                        });
                }
            }
        }
        createdUnsortedDecorations.sort((a, b) =>
            a.from - b.from || a.to - b.to
        );
        createdUnsortedDecorations.forEach(x => rangeSetBuilder.add(x.from, x.to, x.decoration));

        return rangeSetBuilder.finish();
    }
}

// Facet with current obsidian plugin. Need to add it to extensions so other editor's extensions could use the instance of plugin, to get its settings for example.
const cp4RegexFormattingPluginFacet = Facet.define<Cp4RegexFormattingPlugin, Cp4RegexFormattingPlugin>({
    combine: values => values[0],
});

const pluginSpec: PluginSpec<Cp4ViewPluginValue> = {
    decorations: (value: Cp4ViewPluginValue) => value.decorations,
};
const cp4ViewPlugin = ViewPlugin.fromClass(Cp4ViewPluginValue, pluginSpec);
export function createCp4CmExtensions(obsidianPlugin: Cp4RegexFormattingPlugin) {
    const extensions: Extension[] = [cp4ViewPlugin];
    extensions.push(cp4RegexFormattingPluginFacet.of(obsidianPlugin));
    return extensions;
}