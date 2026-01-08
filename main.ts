import { App, Modal, Notice, Plugin, TFile, TFolder } from 'obsidian';

interface BrokenLink {
	file: TFile;
	linkText: string;
	line: number;
	lineText: string;
}

export default class ReplaceBrokenLinksPlugin extends Plugin {
	async onload() {
		// Adiciona comando para processar broken links
		this.addCommand({
			id: 'replace-broken-links',
			name: 'Replace all broken links',
			callback: () => {
				this.showBrokenLinksModal();
			}
		});

		// Adiciona item no ribbon
		this.addRibbonIcon('link-2-off', 'Replace broken links', () => {
			this.showBrokenLinksModal();
		});
	}

	async showBrokenLinksModal() {
		const brokenLinks = await this.findBrokenLinks();
		
		if (brokenLinks.length === 0) {
			new Notice('No broken links found! 🎉');
			return;
		}

		new BrokenLinksModal(this.app, brokenLinks, async () => {
			await this.replaceBrokenLinks(brokenLinks);
		}).open();
	}

	async findBrokenLinks(): Promise<BrokenLink[]> {
		const brokenLinks: BrokenLink[] = [];
		const files = this.app.vault.getMarkdownFiles();
		
		// Criar um Set com todos os nomes de arquivos (sem extensão)
		const existingNotes = new Set<string>();
		files.forEach(file => {
			existingNotes.add(file.basename);
		});

		// Regex para encontrar links wiki [[...]]
		const wikiLinkRegex = /\[\[([^\]]+?)\]\]/g;

		for (const file of files) {
			const content = await this.app.vault.read(file);
			const lines = content.split('\n');

			lines.forEach((line, index) => {
				let match;
				while ((match = wikiLinkRegex.exec(line)) !== null) {
					const fullMatch = match[0];
					const linkText = match[1];
					
					// Separar alias se existir
					const [noteName] = linkText.split('|');
					const cleanNoteName = noteName.trim();

					// Verificar se a nota existe
					if (!existingNotes.has(cleanNoteName)) {
						brokenLinks.push({
							file: file,
							linkText: fullMatch,
							line: index,
							lineText: line
						});
					}
				}
			});
		}

		return brokenLinks;
	}

	async replaceBrokenLinks(brokenLinks: BrokenLink[]): Promise<void> {
		let replacedCount = 0;

		// Agrupar por arquivo para otimizar
		const linksByFile = new Map<TFile, BrokenLink[]>();
		brokenLinks.forEach(link => {
			if (!linksByFile.has(link.file)) {
				linksByFile.set(link.file, []);
			}
			linksByFile.get(link.file)?.push(link);
		});

		// Processar cada arquivo
		for (const [file, links] of linksByFile) {
			const content = await this.app.vault.read(file);
			let newContent = content;

			// Substituir todos os broken links neste arquivo
			links.forEach(link => {
				// Remove os brackets, mas mantém o texto interno
				// Se tiver alias [[link|alias]], usa o alias, senão usa o link
				const match = link.linkText.match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
				if (match) {
					const linkPart = match[1];
					const aliasPart = match[2];
					const replacement = aliasPart || linkPart;
					newContent = newContent.replace(link.linkText, replacement);
					replacedCount++;
				}
			});

			// Salvar o arquivo modificado
			await this.app.vault.modify(file, newContent);
		}

		new Notice(`✅ Replaced ${replacedCount} broken link${replacedCount !== 1 ? 's' : ''}!`);
	}
}

class BrokenLinksModal extends Modal {
	brokenLinks: BrokenLink[];
	onConfirm: () => void;

	constructor(app: App, brokenLinks: BrokenLink[], onConfirm: () => void) {
		super(app);
		this.brokenLinks = brokenLinks;
		this.onConfirm = onConfirm;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();

		contentEl.createEl('h2', { text: 'Broken Links Found' });
		
		contentEl.createEl('p', { 
			text: `Found ${this.brokenLinks.length} broken link${this.brokenLinks.length !== 1 ? 's' : ''} in your vault.` 
		});

		// Criar lista de broken links
		const listContainer = contentEl.createDiv({ cls: 'broken-links-list' });
		listContainer.style.maxHeight = '300px';
		listContainer.style.overflowY = 'auto';
		listContainer.style.marginBottom = '20px';
		listContainer.style.border = '1px solid var(--background-modifier-border)';
		listContainer.style.borderRadius = '5px';
		listContainer.style.padding = '10px';

		// Agrupar por arquivo
		const linksByFile = new Map<string, BrokenLink[]>();
		this.brokenLinks.forEach(link => {
			const fileName = link.file.path;
			if (!linksByFile.has(fileName)) {
				linksByFile.set(fileName, []);
			}
			linksByFile.get(fileName)?.push(link);
		});

		// Mostrar agrupado
		linksByFile.forEach((links, fileName) => {
			const fileDiv = listContainer.createDiv({ cls: 'broken-link-file' });
			fileDiv.createEl('strong', { text: fileName });
			
			const linksList = fileDiv.createEl('ul');
			links.forEach(link => {
				const item = linksList.createEl('li');
				item.createEl('code', { text: link.linkText });
				item.createSpan({ text: ` (line ${link.line + 1})` });
			});
		});

		// Botões
		const buttonContainer = contentEl.createDiv({ cls: 'modal-button-container' });
		buttonContainer.style.display = 'flex';
		buttonContainer.style.gap = '10px';
		buttonContainer.style.justifyContent = 'flex-end';

		const cancelButton = buttonContainer.createEl('button', { text: 'Cancel' });
		cancelButton.onclick = () => this.close();

		const confirmButton = buttonContainer.createEl('button', { 
			text: 'Replace All',
			cls: 'mod-cta'
		});
		confirmButton.onclick = () => {
			this.onConfirm();
			this.close();
		};
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}
