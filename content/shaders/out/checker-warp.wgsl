struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var _S1 : vec2<f32> = vec2<f32>(0.60000002384185791f);
    var d_0 : vec2<f32> = uv_0 - _S1 * vec2<f32>(sin(time_1 * 0.69999998807907104f), cos(time_1 * 0.5f));
    var _S2 : f32 = exp(- dot(d_0, d_0) * 6.0f);
    var g_0 : vec2<f32> = (uv_0 + d_0 * _S1 * vec2<f32>(_S2)) * vec2<f32>(6.0f);
    var s_0 : f32 = sin(g_0.x * 3.1415927410125732f) * sin(g_0.y * 3.1415927410125732f);
    var w_0 : f32 = (fwidth((s_0)));
    return vec4<f32>(mix(vec3<f32>(0.10000000149011612f, 0.10000000149011612f, 0.15000000596046448f), vec3<f32>(0.94999998807907104f, 0.89999997615814209f, 0.80000001192092896f), vec3<f32>(smoothstep(- w_0, w_0, s_0))) * vec3<f32>((1.0f - 0.30000001192092896f * _S2)), 1.0f);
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

