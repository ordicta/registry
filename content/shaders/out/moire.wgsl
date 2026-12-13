struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn rot_0( p_0 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_0 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S1 : f32 = p_0.x;
    var _S2 : f32 = p_0.y;
    return vec2<f32>(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

fn stripes_0( p_1 : vec2<f32>,  a_1 : f32) -> f32
{
    var x_0 : f32 = rot_0(p_1, a_1).x * 40.0f;
    var w_0 : f32 = (fwidth((x_0)));
    return smoothstep(- w_0, w_0, sin(x_0 * 3.1415927410125732f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    return vec4<f32>(mix(vec3<f32>(0.05000000074505806f, 0.05000000074505806f, 0.079999998211860657f), vec3<f32>(0.89999997615814209f, 0.85000002384185791f, 0.75f), vec3<f32>((stripes_0(uv_0, 0.0f) * stripes_0(uv_0 + vec2<f32>(sin(time_1 * 0.30000001192092896f) * 0.10000000149011612f, 0.0f), 0.05000000074505806f + 0.029999999329447746f * sin(time_1 * 0.20000000298023224f))))), 1.0f);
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

