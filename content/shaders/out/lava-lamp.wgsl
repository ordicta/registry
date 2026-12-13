struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var _S1 : f32 = res_0.y;
    var _S2 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(_S1);
    var i_0 : i32 = i32(0);
    var f_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(7)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_0);
        var r_0 : f32 = 0.11999999731779099f + 0.05000000074505806f * sin(fi_0 * 1.7000000476837158f);
        var _S3 : vec2<f32> = _S2 - vec2<f32>(sin(fi_0 * 2.0999999046325684f) * 0.60000002384185791f, sin(time_1 * (0.30000001192092896f + fi_0 * 0.070000000298023224f) + fi_0) * 0.80000001192092896f);
        var f_1 : f32 = f_0 + r_0 * r_0 / dot(_S3, _S3);
        i_0 = i_0 + i32(1);
        f_0 = f_1;
    }
    return vec4<f32>(mix(mix(vec3<f32>(0.20000000298023224f, 0.019999999552965164f, 0.10000000149011612f), vec3<f32>(0.05000000074505806f, 0.0f, 0.15000000596046448f), vec3<f32>((fragCoord_0.y / _S1))), mix(vec3<f32>(1.0f, 0.34999999403953552f, 0.10000000149011612f), vec3<f32>(1.0f, 0.80000001192092896f, 0.20000000298023224f), vec3<f32>(saturate(f_0 - 1.0f))), vec3<f32>(smoothstep(0.94999998807907104f, 1.0499999523162842f, f_0))) + vec3<f32>(0.60000002384185791f, 0.15000000596046448f, 0.05000000074505806f) * vec3<f32>(smoothstep(0.40000000596046448f, 1.0f, f_0)) * vec3<f32>(0.30000001192092896f), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S4 : f32 = pos_0.x;
    var _S5 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S5 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S5 = pos_0.y;
    }
    var _S6 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S4, _S5), u_0.resolution_0, u_0.time_0) );
    return _S6;
}

