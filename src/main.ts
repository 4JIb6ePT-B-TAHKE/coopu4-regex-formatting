import { Editor, MarkdownView, Modal, Notice, Plugin } from 'obsidian';
import { SETTINGS_WITH_DEFAULT_VALUES, Cp4PluginSettings, Cp4SettingTab } from './settings/cp4_settings';
import { createCp4CmExtensions } from './editor_extensions/cp4_editor_extension';

export default class Cp4RegexFormattingPlugin extends Plugin {
	settings: Cp4PluginSettings;

	async onload() {
		console.log('coopu4 onload');
		await this.loadSavedPluginSettings();
		this.addSettingTab(new Cp4SettingTab(this.app, this));

		this.registerEditorExtension(createCp4CmExtensions(this));
	}

	onunload() {

	}

	async loadSavedPluginSettings() {
		this.settings = Object.assign({}, SETTINGS_WITH_DEFAULT_VALUES, await this.loadData());
	}

	async savePluginSettings() {
		await this.saveData(this.settings);
	}
}


