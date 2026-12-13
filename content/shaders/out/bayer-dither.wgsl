struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn bayer2_0( a_0 : vec2<f32>) -> f32
{
    var _S1 : vec2<f32> = floor(a_0);
    var _S2 : f32 = _S1.y;
    return fract(_S1.x * 0.5f + _S2 * _S2 * 0.75f);
}

fn bayer8_0( a_1 : vec2<f32>) -> f32
{
    return (bayer2_0(vec2<f32>(0.25f) * a_1) * 0.25f + bayer2_0(vec2<f32>(0.5f) * a_1)) * 0.25f + bayer2_0(a_1);
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = fragCoord_0 / res_0;
    return vec4<f32>(mix(vec3<f32>(0.079999998211860657f, 0.059999998658895493f, 0.15999999642372131f), vec3<f32>(0.98000001907348633f, 0.75f, 0.44999998807907104f), vec3<f32>((floor((0.5f + 0.5f * sin(uv_0.x * 3.0f + time_1 * 0.60000002384185791f) * cos(uv_0.y * 2.0f - time_1 * 0.40000000596046448f)) * 3.0f + bayer8_0(floor(fragCoord_0 / vec2<f32>(2.0f)))) / 3.0f))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S3 : f32 = pos_0.x;
    var _S4 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S4 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S4 = pos_0.y;
    }
    var _S5 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S3, _S4), u_0.resolution_0, u_0.time_0) );
    return _S5;
}

