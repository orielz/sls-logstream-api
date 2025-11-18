import { expect } from 'chai';
import sinon from 'sinon';
import proxyquire from 'proxyquire';

describe('Service Tests', () => {
  let findFilesByRepoAndTagsStub;
  let loggerStub;
  let service;

  beforeEach(() => {
    // Logger mock
    loggerStub = {
      error: sinon.stub(),
      info: sinon.stub(),
      warn: sinon.stub(),
      debug: sinon.stub()
    };

    // S3 find files mock
    findFilesByRepoAndTagsStub = sinon.stub().resolves([
      {
        repo_name: 'test-repo',
        tags: ['tag1', 'tag2'],
        key: 'changelogs/owner/test-repo/tag1-tag2/client.md',
        filename: 'client.md',
        content: '# Changelog content'
      }
    ]);

    // Load service with mocked dependencies
    service = proxyquire('../service', {
      './common/s3-client': {
        findFilesByRepoAndTags: findFilesByRepoAndTagsStub
      },
      './common/logger': { default: loggerStub }
    });
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('getFilesByReposAndTags', () => {
    it('should fetch files for a single repo with tags', async () => {
      const requests = [
        { repo_name: 'test-repo', tags: ['tag1', 'tag2'] }
      ];

      const result = await service.getFilesByReposAndTags(requests);

      expect(result).to.have.length(1);
      expect(result[0].repo_name).to.equal('test-repo');
      expect(result[0].tags).to.deep.equal(['tag1', 'tag2']);
      expect(result[0].files).to.have.length(1);
      expect(findFilesByRepoAndTagsStub.calledOnce).to.be.true;
    });

    it('should fetch files for multiple repos', async () => {
      const requests = [
        { repo_name: 'repo1', tags: ['tag1'] },
        { repo_name: 'repo2', tags: ['tag2', 'tag3'] }
      ];

      findFilesByRepoAndTagsStub.onFirstCall().resolves([
        {
          repo_name: 'repo1',
          tags: ['tag1'],
          key: 'changelogs/owner/repo1/tag1/client.md',
          filename: 'client.md',
          content: '# Repo1 changelog'
        }
      ]);
      findFilesByRepoAndTagsStub.onSecondCall().resolves([
        {
          repo_name: 'repo2',
          tags: ['tag2', 'tag3'],
          key: 'changelogs/owner/repo2/tag2-tag3/developer.md',
          filename: 'developer.md',
          content: '# Repo2 changelog'
        }
      ]);

      const result = await service.getFilesByReposAndTags(requests);

      expect(result).to.have.length(2);
      expect(findFilesByRepoAndTagsStub.calledTwice).to.be.true;
    });

    it('should handle missing repo_name', async () => {
      const requests = [
        { repo_name: '', tags: ['tag1'] }
      ];

      const result = await service.getFilesByReposAndTags(requests);

      expect(result).to.have.length(1);
      expect(result[0].files[0].error).to.include('repo_name is required');
    });

    it('should handle missing tags', async () => {
      const requests = [
        { repo_name: 'test-repo', tags: [] }
      ];

      const result = await service.getFilesByReposAndTags(requests);

      expect(result).to.have.length(1);
      expect(result[0].files[0].error).to.include('At least one tag is required');
    });
  });
});

