import { CommandHandler, FunctionHandler } from '@iote/cqrs';
import { HandlerTools } from '@iote/cqrs';
import { AddNoteToBudgetCommand, AddNoteToBudgetResult } from './add-note.command';

/**
 * Repository for budget notes data access
 */
export interface BudgetNotesRepository {
  addNote(noteData: {
    budgetId: string;
    year: number;
    createdBy: string;
  }): Promise<{ noteId: string }>;
}

/**
 * Concrete implementation of BudgetNotesRepository
 */
export class BudgetNotesRepositoryImpl implements BudgetNotesRepository {
  constructor(private tools: HandlerTools) {}

  async addNote(noteData: {
    budgetId: string;
    year: number;
    createdBy: string;
  }): Promise<{ noteId: string }> {
    
    // Using Firestore through @ngfire/functions utilities
    const firestore = this.tools.getRepository<any>(`budgets/${noteData.budgetId}/notes`);
    
    // Add the note document to the budget's notes subcollection
    const noteDoc = await firestore.add({
      year: noteData.year,
      createdBy: noteData.createdBy,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    this.tools.Logger.log(() => `[AddNoteToBudgetHandler] - Note added with ID: ${noteDoc.id} for budget ${noteData.budgetId}, year ${noteData.year}`);

    return { noteId: noteDoc.id };
  }
}

/**
 * Command Handler for adding notes to budgets
 * Implements the CQRS Command side pattern
 */
@CommandHandler(AddNoteToBudgetCommand)
export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
{
  /**
   * Execute the command to add a note to a budget
   */
  async execute(command: AddNoteToBudgetCommand, tools: HandlerTools): Promise<AddNoteToBudgetResult> 
  {
    tools.Logger.log(() => `[AddNoteToBudgetHandler] - Executing add note command for budget: ${command.budgetId}, year: ${command.year}`);
    
    try {
      // Create repository instance with tools
      const repository: BudgetNotesRepository = new BudgetNotesRepositoryImpl(tools);
      
      // Validate year range
      const currentYear = new Date().getFullYear();
      if (command.year < currentYear - 10 || command.year > currentYear + 10) {
        tools.Logger.error(() => `[AddNoteToBudgetHandler] - Invalid year: ${command.year}`);
        
        return {
          noteId: '',
          success: false,
          message: 'Year is outside valid range'
        };
      }

      // Execute the data access operation
      const result = await repository.addNote({
        budgetId: command.budgetId,
        year: command.year,
        createdBy: command.createdBy
      });

      tools.Logger.log(() => `[AddNoteToBudgetHandler] - Successfully added note ${result.noteId} to budget ${command.budgetId} for year ${command.year}`);

      return {
        noteId: result.noteId,
        success: true,
        message: 'Note added successfully to budget'
      };

    } catch (error) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler] - Error adding note to budget ${command.budgetId}:`, error);
      
      return {
        noteId: '',
        success: false,
        message: `Failed to add note to budget: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
}