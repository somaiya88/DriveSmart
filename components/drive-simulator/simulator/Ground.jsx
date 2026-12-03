import React, { memo } from "react";

function Ground() {
  return (
    <group>
      {/* Vast primary ground plane — 8000 x 8000 units (উজ্জ্বল সবুজ ঘাস) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        position={[0, -0.05, 0]}
      >
        <planeGeometry args={[8000, 8000]} />
        <meshStandardMaterial
          color="#4abc54" // কালো/ডার্ক টোন বদলে উজ্জ্বল সবুজ করা হলো
          roughness={0.95}
          metalness={0}
        />
      </mesh>

      {/* City District Base Foundations — আগে ডার্ক ছিল, এখন হালকা সবুজ করা হলো */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[2200, 2600]} />
        <meshStandardMaterial color="#3da34a" roughness={0.9} />
      </mesh>

      {/* Commercial Downtown Foundation — আগে ডার্ক ছিল, এখন ঘাসের সাথে ম্যাচিং সবুজ করা হলো */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[450, -0.039, 100]} receiveShadow>
        <planeGeometry args={[900, 1100]} />
        <meshStandardMaterial color="#47a84f" roughness={0.85} />
      </mesh>

      {/* City Central Park Greenery Zone — এটি অলরেডি সবুজ আছে */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-350, -0.038, 200]} receiveShadow>
        <planeGeometry args={[700, 600]} />
        <meshStandardMaterial color="#44bd32" roughness={0.98} />
      </mesh>

      {/* Industrial District Foundation — আগে ব্লু-ডার্ক ছিল, এখন সবুজ ভ্যারিয়েন্ট করা হলো */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1050, -0.039, -200]} receiveShadow>
        <planeGeometry args={[800, 1200]} />
        <meshStandardMaterial color="#5a9e52" roughness={0.92} />
      </mesh>

      {/* Surrounding Forest Horizon Rim Ring — পেছনের দিগন্তের রিং গভীর সবুজ করা হলো */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.045, 0]}>
        <ringGeometry args={[2600, 4200, 64]} />
        <meshStandardMaterial color="#2d7a3a" roughness={1} />
      </mesh>
    </group>
  );
}

// Ground takes no props and never needs to change after first mount — memoize
// it so the HUD's ~20fps state ticks (which re-render the whole <Game/> tree)
// don't force this large static mesh set to re-render every frame.
export default memo(Ground);
