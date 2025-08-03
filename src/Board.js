import React from 'react';
import Dragula from 'dragula';
import 'dragula/dist/dragula.css';
import Swimlane from './Swimlane';
import './Board.css';

export default class Board extends React.Component {
  constructor(props) {
    super(props);
    const clients = this.getClients();
    this.state = {
      clients: {
        backlog: clients.filter(client => !client.status || client.status === 'backlog'),
        inProgress: clients.filter(client => client.status && client.status === 'in-progress'),
        complete: clients.filter(client => client.status && client.status === 'complete'),
      }
    }
    this.swimlanes = {
      backlog: React.createRef(),
      inProgress: React.createRef(),
      complete: React.createRef(),
    }
    this._draggedCardData = null; // Store data about dragged card
  }

  componentDidMount() {
    // Small delay to ensure refs are properly set
    setTimeout(() => {
      if (!this.drake && !this._isUnmounted) {
        this.initializeDragula();
      }
    }, 100);
  }

  initializeDragula() {
    try {
      // Check if component is still mounted
      if (this._isUnmounted) return;

      // Check if all refs are available
      const containers = [
        this.swimlanes.backlog.current,
        this.swimlanes.inProgress.current,
        this.swimlanes.complete.current
      ].filter(container => container !== null);

      if (containers.length !== 3) {
        console.warn('Not all swimlane containers are ready, retrying...');
        setTimeout(() => {
          if (!this._isUnmounted) {
            this.initializeDragula();
          }
        }, 200);
        return;
      }

      // Destroy existing drake if it exists
      if (this.drake) {
        this.drake.destroy();
      }

      this.drake = Dragula(containers, {
        moves: function (el, source, handle, sibling) {
          return true; // elements are always draggable by default
        },
        accepts: function (el, target, source, sibling) {
          return true; // elements can be dropped in any of the containers by default
        },
        invalid: function (el, handle) {
          return false; // don't prevent any drags from initiating by default
        }
      });

      this.drake.on('drag', (el, source) => {
        // Store the card data when drag starts
        const cardId = el.getAttribute('data-id');
        this._draggedCardData = {
          cardId,
          sourceContainer: source
        };
      });

      this.drake.on('drop', (el, target, source, sibling) => {
        try {
          // Check if component is still mounted
          if (this._isUnmounted) return;

          // Get the card ID and determine new status
          const cardId = el.getAttribute('data-id');
          if (!cardId) return;

          let newStatus = 'backlog';

          if (target === this.swimlanes.inProgress.current) {
            newStatus = 'in-progress';
          } else if (target === this.swimlanes.complete.current) {
            newStatus = 'complete';
          }

          // Update card status and color immediately
          el.setAttribute('data-status', newStatus);
          this.updateCardClass(el, newStatus);

          // Clear the dragged card data
          this._draggedCardData = null;

          // Don't update React state - let Dragula handle the DOM
          // This prevents the removeChild error
        } catch (error) {
          console.error('Error in drop handler:', error);
        }
      });

      this.drake.on('cancel', (el, container, source) => {
        // Clear the dragged card data when drag is cancelled
        this._draggedCardData = null;
      });

      this.drake.on('remove', (el, container, source) => {
        // Clear the dragged card data when element is removed
        this._draggedCardData = null;
      });
    } catch (error) {
      console.error('Error initializing Dragula:', error);
    }
  }

  updateCardClass(element, status) {
    try {
      // Remove existing color classes
      element.classList.remove('Card-grey', 'Card-blue', 'Card-green');
      
      // Add appropriate color class
      if (status === 'backlog') {
        element.classList.add('Card-grey');
      } else if (status === 'in-progress') {
        element.classList.add('Card-blue');
      } else if (status === 'complete') {
        element.classList.add('Card-green');
      }
    } catch (error) {
      console.error('Error updating card class:', error);
    }
  }

  updateCardStatus(cardId, newStatus) {
    try {
      // Find the card in current state
      let card = null;
      let currentStatus = null;

      // Search through all swimlanes to find the card
      Object.keys(this.state.clients).forEach(status => {
        const foundCard = this.state.clients[status].find(client => client.id === cardId);
        if (foundCard) {
          card = foundCard;
          currentStatus = status;
        }
      });

      if (card && currentStatus) {
        // Create new state
        const newClients = { ...this.state.clients };
        
        // Remove card from current swimlane
        newClients[currentStatus] = newClients[currentStatus].filter(client => client.id !== cardId);
        
        // Add card to new swimlane with updated status
        const updatedCard = { ...card, status: newStatus };
        const targetSwimlane = newStatus === 'in-progress' ? 'inProgress' : newStatus;
        
        // Ensure target swimlane exists
        if (!newClients[targetSwimlane]) {
          newClients[targetSwimlane] = [];
        }
        
        newClients[targetSwimlane] = [...newClients[targetSwimlane], updatedCard];

        // Update state
        this.setState({ clients: newClients });
      }
    } catch (error) {
      console.error('Error updating card status:', error);
    }
  }

  componentWillUnmount() {
    this._isUnmounted = true;
    
    if (this.drake) {
      try {
        // Remove specific event listeners
        this.drake.off('drag');
        this.drake.off('drop');
        this.drake.off('cancel');
        this.drake.off('remove');
        
        // Destroy the drake instance
        this.drake.destroy();
        
        // Clear the reference
        this.drake = null;
      } catch (error) {
        console.error('Error during drake cleanup:', error);
        // Force clear the reference even if destroy fails
        this.drake = null;
      }
    }
  }
  getClients() {
    return [
      ['1','Stark, White and Abbott','Cloned Optimal Architecture', 'in-progress'],
      ['2','Wiza LLC','Exclusive Bandwidth-Monitored Implementation', 'complete'],
      ['3','Nolan LLC','Vision-Oriented 4Thgeneration Graphicaluserinterface', 'backlog'],
      ['4','Thompson PLC','Streamlined Regional Knowledgeuser', 'in-progress'],
      ['5','Walker-Williamson','Team-Oriented 6Thgeneration Matrix', 'in-progress'],
      ['6','Boehm and Sons','Automated Systematic Paradigm', 'backlog'],
      ['7','Runolfsson, Hegmann and Block','Integrated Transitional Strategy', 'backlog'],
      ['8','Schumm-Labadie','Operative Heuristic Challenge', 'backlog'],
      ['9','Kohler Group','Re-Contextualized Multi-Tasking Attitude', 'backlog'],
      ['10','Romaguera Inc','Managed Foreground Toolset', 'backlog'],
      ['11','Reilly-King','Future-Proofed Interactive Toolset', 'complete'],
      ['12','Emard, Champlin and Runolfsdottir','Devolved Needs-Based Capability', 'backlog'],
      ['13','Fritsch, Cronin and Wolff','Open-Source 3Rdgeneration Website', 'complete'],
      ['14','Borer LLC','Profit-Focused Incremental Orchestration', 'backlog'],
      ['15','Emmerich-Ankunding','User-Centric Stable Extranet', 'in-progress'],
      ['16','Willms-Abbott','Progressive Bandwidth-Monitored Access', 'in-progress'],
      ['17','Brekke PLC','Intuitive User-Facing Customerloyalty', 'complete'],
      ['18','Bins, Toy and Klocko','Integrated Assymetric Software', 'backlog'],
      ['19','Hodkiewicz-Hayes','Programmable Systematic Securedline', 'backlog'],
      ['20','Murphy, Lang and Ferry','Organized Explicit Access', 'backlog'],
    ].map(companyDetails => ({
      id: companyDetails[0],
      name: companyDetails[1],
      description: companyDetails[2],
      status: companyDetails[3],
    }));
  }
  renderSwimlane(name, clients, ref) {
    return (
      <Swimlane name={name} clients={clients} dragulaRef={ref}/>
    );
  }

  render() {
    return (
      <div className="Board">
        <div className="container-fluid">
          <div className="row">
            <div className="col-md-4">
              {this.renderSwimlane('Backlog', this.state.clients.backlog, this.swimlanes.backlog)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('In Progress', this.state.clients.inProgress, this.swimlanes.inProgress)}
            </div>
            <div className="col-md-4">
              {this.renderSwimlane('Complete', this.state.clients.complete, this.swimlanes.complete)}
            </div>
          </div>
        </div>
      </div>
    );
  }
}
