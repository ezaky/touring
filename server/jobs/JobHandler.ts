export default interface JobHandler {
    // the params passed to JobsManager when the job was created
    run(params: any);
}