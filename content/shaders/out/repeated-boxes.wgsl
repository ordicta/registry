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

fn sdBox_0( p_1 : vec3<f32>,  b_0 : vec3<f32>) -> f32
{
    var q_0 : vec3<f32> = abs(p_1) - b_0;
    return length(max(q_0, vec3<f32>(0.0f))) + min(max(q_0.x, max(q_0.y, q_0.z)), 0.0f) - 0.05000000074505806f;
}

fn mapB_0( p_2 : vec3<f32>,  time_1 : f32) -> f32
{
    const c_1 : vec3<f32> = vec3<f32>(2.0f, 2.0f, 2.0f);
    var id_0 : vec3<f32> = floor(p_2 / c_1 + vec3<f32>(0.5f));
    var _S3 : vec3<f32> = p_2 - c_1 * id_0;
    var q_1 : vec3<f32> = _S3;
    var _S4 : vec2<f32> = rot_0(_S3.xy, time_1 * 0.5f + id_0.z);
    q_1.x = _S4.x;
    q_1.y = _S4.y;
    var _S5 : vec2<f32> = rot_0(q_1.yz, time_1 * 0.30000001192092896f + id_0.x);
    q_1.y = _S5.x;
    q_1.z = _S5.y;
    return sdBox_0(q_1, vec3<f32>(0.34999999403953552f, 0.34999999403953552f, 0.34999999403953552f));
}

fn palette_0( t_0 : f32,  a_1 : vec3<f32>,  b_1 : vec3<f32>,  c_2 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_1 + b_1 * cos(vec3<f32>(6.2831854820251465f) * (c_2 * vec3<f32>(t_0) + d_0));
}

fn rainbow_0( t_1 : f32) -> vec3<f32>
{
    const _S6 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S6, _S6, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn gammaOut_0( c_3 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_3), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_2 : f32) -> vec4<f32>
{
    var _S7 : vec3<f32> = vec3<f32>(1.0f, 1.0f, time_2);
    var _S8 : vec3<f32> = normalize(vec3<f32>((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), 1.2000000476837158f));
    var i_0 : i32 = i32(0);
    var t_2 : f32 = 0.0f;
    var steps_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(80)))
        {
        }
        else
        {
            break;
        }
        var d_1 : f32 = mapB_0(_S7 + _S8 * vec3<f32>(t_2), time_2);
        var _S9 : bool;
        if((d_1 < 0.0010000000474974513f))
        {
            _S9 = true;
        }
        else
        {
            _S9 = (t_2 > 30.0f);
        }
        if(_S9)
        {
            break;
        }
        var t_3 : f32 = t_2 + d_1;
        var steps_1 : f32 = steps_0 + 1.0f;
        i_0 = i_0 + i32(1);
        t_2 = t_3;
        steps_0 = steps_1;
    }
    var _S10 : vec3<f32> = vec3<f32>((1.0f - steps_0 / 80.0f));
    return vec4<f32>(gammaOut_0(mix(rainbow_0(t_2 * 0.029999999329447746f + 0.60000002384185791f) * _S10 * _S10, vec3<f32>(0.0f, 0.0f, 0.0f), vec3<f32>((1.0f - exp(-0.059999998658895493f * t_2))))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S11 : f32 = pos_0.x;
    var _S12 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S12 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S12 = pos_0.y;
    }
    var _S13 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S11, _S12), u_0.resolution_0, u_0.time_0) );
    return _S13;
}

