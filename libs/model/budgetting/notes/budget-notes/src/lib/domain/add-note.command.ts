import { Command } from '@iote/cqrs';

/**
 * Command to add a note to a specific budget
 */
export class AddNoteToBudgetCommand implements Command {
  constructor(
    public readonly budgetId: string,
    public readonly year: number,
    public readonly createdBy: string
  ) {

    if (!budgetId || budgetId.trim() === '') {
      throw new Error('Budget ID is required');
    }
    
    if (!year || year.toString().trim() === '') {
      throw new Error('Year is required');
    }
    
    if (!createdBy || createdBy.trim() === '') {
      throw new Error('Created by field is required');
    }
  }
}

/**
 * Result of the add note operation
 */
export interface AddNoteToBudgetResult {
  noteId: string;
  success: boolean;
  message?: string;
}