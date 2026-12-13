struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = fragCoord_0 / res_0;
    var _S1 : f32 = uv_0.y;
    var _S2 : f32 = length((uv_0 - vec2<f32>(0.5f, 0.55000001192092896f)) * vec2<f32>(res_0.x / res_0.y, 1.0f));
    var _S3 : vec3<f32> = mix(mix(vec3<f32>(1.0f, 0.55000001192092896f, 0.30000001192092896f), vec3<f32>(0.25f, 0.10000000149011612f, 0.34999999403953552f), vec3<f32>(_S1)) + vec3<f32>(1.0f, 0.69999998807907104f, 0.40000000596046448f) * vec3<f32>(exp(- _S2 * 6.0f)) * vec3<f32>(0.80000001192092896f), vec3<f32>(1.0f, 0.94999998807907104f, 0.80000001192092896f), vec3<f32>(smoothstep(0.079999998211860657f, 0.075000002980232239f, _S2)));
    var i_0 : i32 = i32(0);
    var col_0 : vec3<f32> = _S3;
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
        var _S4 : f32 = uv_0.x;
        var y_0 : f32 = 0.5f - fi_0 * 0.070000000298023224f + 0.014999999664723873f * sin(_S4 * (8.0f + fi_0 * 3.0f) + time_1 * (0.5f + fi_0 * 0.30000001192092896f)) + 0.0080000003799796104f * sin(_S4 * 23.0f - time_1 * (1.0f + fi_0 * 0.40000000596046448f));
        var _S5 : vec3<f32> = mix(col_0, mix(vec3<f32>(0.55000001192092896f, 0.25f, 0.40000000596046448f), vec3<f32>(0.05000000074505806f, 0.05000000074505806f, 0.15000000596046448f), vec3<f32>((fi_0 / 6.0f))), vec3<f32>(smoothstep(y_0 + 0.0030000000260770321f, y_0 - 0.0030000000260770321f, _S1)));
        i_0 = i_0 + i32(1);
        col_0 = _S5;
    }
    return vec4<f32>(col_0, 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S6 : f32 = pos_0.x;
    var _S7 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S7 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S7 = pos_0.y;
    }
    var _S8 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S6, _S7), u_0.resolution_0, u_0.time_0) );
    return _S8;
}

