import React from 'react';
import { DyvixSkeletonWrapper } from '../../../src';

export function SkeletonTest() {
  const [loading, setLoading] = React.useState(true);
  const [depth, setDepth] = React.useState(3);
  const [hideActions, setHideActions] = React.useState(false);
  const [keepActions, setKeepActions] = React.useState(false);

  return (
    <div style={{ maxWidth: 420 }}>
      <div
        style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}
      >
        <button onClick={() => setLoading((v) => !v)}>
          {loading ? 'Show content' : 'Show skeleton'}
        </button>

        <button onClick={() => setDepth((d) => Math.max(0, d - 1))}>
          Depth -
        </button>

        <span>Depth: {depth}</span>

        <button onClick={() => setDepth((d) => d + 1)}>Depth +</button>

        <label>
          <input
            type="checkbox"
            checked={keepActions}
            onChange={(e) => setKeepActions(e.target.checked)}
          />
          Keep actions
        </label>

        <label>
          <input
            type="checkbox"
            checked={hideActions}
            onChange={(e) => setHideActions(e.target.checked)}
          />
          Hide actions
        </label>
      </div>

      <DyvixSkeletonWrapper
        loading={loading}
        depth={depth}
        keepIds={keepActions ? ['actions'] : []}
        hideIds={hideActions ? ['actions'] : []}
        animation={'zoom'}
        skeletonAnimation="chroma"
      >
        <div
          id="card"
          style={{
            width: 360,
            overflow: 'hidden',
            borderRadius: 20,
            border: '1px solid #ddd',
            background: '#fff',
            color: '#252525'
          }}
        >
          <img
            id="cover"
            src="https://upload.wikimedia.org/wikipedia/commons/f/f0/Random_landscape_photo_I_took.jpg"
            alt=""
            style={{
              width: '100%',
              height: 145,
              objectFit: 'cover',
              display: 'block'
            }}
          />

          <div style={{ padding: 20 }}>
            <div
              id="header"
              style={{ display: 'flex', gap: 14, alignItems: 'center' }}
            >
              <img
                id="avatar"
                src="https://upload.wikimedia.org/wikipedia/commons/f/f8/Profile_photo_placeholder_square.svg"
                alt="Profile"
                style={{
                  width: 64,
                  height: 64,
                  objectFit: 'cover',
                  borderRadius: '50%'
                }}
              />

              <div id="info">
                <h3 id="name" style={{ margin: 0 }}>
                  John Doe
                </h3>
                <p id="role" style={{ margin: '5px 0', color: '#777' }}>
                  UI/UX Designer
                </p>
              </div>
            </div>

            <p id="description" style={{ lineHeight: 1.6 }}>
              Passionate about creating beautiful digital experiences and
              building products that people love.
            </p>

            <div id="stats" style={{ display: 'flex', gap: 30 }}>
              <div>
                <strong>248</strong>
                <p>Projects</p>
              </div>

              <div>
                <strong>12.8K</strong>
                <p>Followers</p>
              </div>
            </div>

            <div
              id="actions"
              style={{ display: 'flex', gap: 10, marginTop: 15 }}
            >
              <button>Follow</button>
              <button>Message</button>
            </div>
          </div>
        </div>
      </DyvixSkeletonWrapper>
    </div>
  );
}
