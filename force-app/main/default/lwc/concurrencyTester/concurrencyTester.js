import { LightningElement, track } from 'lwc';
import slowSynchronousCall from '@salesforce/apex/ConcurrencyTestController.slowSynchronousCall';
import startContinuationCall from '@salesforce/apexContinuation/ConcurrencyTestController.startContinuationCall';

export default class ConcurrencyTester extends LightningElement {
    @track syncResults = [];
    @track asyncResults = [];

    testSynchronous() {
        this.syncResults = [];
        console.log('--- FIRING 15 SYNCHRONOUS REQUESTS ---');

        for (let i = 1; i <= 15; i++) {
            slowSynchronousCall()
                .then(result => {
                    this.syncResults.push(`Sync Req ${i}: ✅ Success`);
                })
                .catch(error => {
                    // Requests 11-15 should hit this catch block
                    const errMsg = error.body ? error.body.message : error.message;
                    this.syncResults.push(`Sync Req ${i}: ❌ FAILED - ${errMsg}`);
                    console.error(`Sync Req ${i} FAILED:`, error);
                });
        }
    }

    testContinuation() {
        this.asyncResults = [];
        console.log('--- FIRING 15 CONTINUATION REQUESTS ---');

        for (let i = 1; i <= 15; i++) {
            startContinuationCall()
                .then(result => {
                    this.asyncResults.push(`Async Req ${i}: ✅ Success`);
                })
                .catch(error => {
                    const errMsg = error.body ? error.body.message : error.message;
                    this.asyncResults.push(`Async Req ${i}: ❌ FAILED - ${errMsg}`);
                    console.error(`Async Req ${i} FAILED:`, error);
                });
        }
    }
}