struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn hash21_0( p_0 : vec2<f32>) -> f32
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn vnoise_0( p_1 : vec2<f32>) -> f32
{
    var i_0 : vec2<f32> = floor(p_1);
    var f_0 : vec2<f32> = fract(p_1);
    var u_1 : vec2<f32> = f_0 * f_0 * (vec2<f32>(3.0f) - vec2<f32>(2.0f) * f_0);
    var _S2 : f32 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2<f32>(1.0f, 0.0f)), _S2), mix(hash21_0(i_0 + vec2<f32>(0.0f, 1.0f)), hash21_0(i_0 + vec2<f32>(1.0f, 1.0f)), _S2), u_1.y);
}

fn rot_0( p_2 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_0 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S3 : f32 = p_2.x;
    var _S4 : f32 = p_2.y;
    return vec2<f32>(c_0 * _S3 - s_0 * _S4, s_0 * _S3 + c_0 * _S4);
}

fn fbm_0( p_3 : vec2<f32>) -> f32
{
    var _S5 : vec2<f32> = p_3;
    var i_1 : i32 = i32(0);
    var a_1 : f32 = 0.5f;
    var s_1 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var s_2 : f32 = s_1 + a_1 * vnoise_0(_S5);
        var _S6 : vec2<f32> = rot_0(_S5, 0.5f) * vec2<f32>(2.0199999809265137f) + vec2<f32>(17.0f);
        var a_2 : f32 = a_1 * 0.5f;
        var _S7 : i32 = i_1 + i32(1);
        _S5 = _S6;
        i_1 = _S7;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

fn vgScene_0( p_4 : vec2<f32>,  t_0 : f32) -> vec3<f32>
{
    var _S8 : f32 = p_4.y;
    var _S9 : vec3<f32> = mix(mix(vec3<f32>(0.94999998807907104f, 0.69999998807907104f, 0.44999998807907104f), vec3<f32>(0.30000001192092896f, 0.44999998807907104f, 0.75f), vec3<f32>(saturate(_S8 * 0.80000001192092896f + 0.40000000596046448f))), vec3<f32>(1.0f, 0.94999998807907104f, 0.80000001192092896f), vec3<f32>(smoothstep(0.0099999997764825821f, -0.0099999997764825821f, length(p_4 - vec2<f32>(0.60000002384185791f, 0.34999999403953552f)) - 0.18000000715255737f)));
    var _S10 : f32 = p_4.x;
    var h2_0 : f32 = -0.20000000298023224f + 0.10000000149011612f * sin(_S10 * 2.5999999046325684f + 2.0f) + 0.039999999105930328f * fbm_0(vec2<f32>(_S10 * 6.0f, 3.0f));
    var col_0 : vec3<f32>;
    if((_S8 < (0.15000000596046448f + 0.11999999731779099f * sin(_S10 * 1.7000000476837158f) + 0.05000000074505806f * fbm_0(vec2<f32>(_S10 * 4.0f, 1.0f)))))
    {
        col_0 = vec3<f32>(0.44999998807907104f, 0.37999999523162842f, 0.44999998807907104f);
    }
    else
    {
        col_0 = _S9;
    }
    if((_S8 < h2_0))
    {
        col_0 = mix(vec3<f32>(0.20000000298023224f, 0.30000001192092896f, 0.15000000596046448f), vec3<f32>(0.34999999403953552f, 0.41999998688697815f, 0.20000000298023224f), vec3<f32>(fbm_0(p_4 * vec2<f32>(5.0f))));
    }
    else
    {
    }
    var bc_0 : vec2<f32> = p_4 - vec2<f32>(-0.69999998807907104f + 0.10000000149011612f * sin(t_0 * 0.30000001192092896f), 0.55000001192092896f);
    var _S11 : f32 = bc_0.x;
    var _S12 : bool;
    if(((abs(bc_0.y - 0.059999998658895493f * abs(sin(_S11 * 12.0f + t_0 * 4.0f))) - 0.0080000003799796104f) < 0.0f))
    {
        _S12 = ((abs(_S11)) < 0.11999999731779099f);
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_0 = vec3<f32>(0.10000000149011612f, 0.10000000149011612f, 0.11999999731779099f);
    }
    else
    {
    }
    return col_0;
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var v_0 : vec2<f32> = fragCoord_0 / res_0 - vec2<f32>(0.5f);
    var vig_0 : f32 = 1.0f - dot(v_0, v_0) * 1.2999999523162842f;
    var col_1 : vec3<f32> = vgScene_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), time_1) * vec3<f32>((smoothstep(0.0f, 1.0f, vig_0) * 0.85000002384185791f + 0.15000000596046448f * vig_0));
    var frame_0 : f32 = floor(time_1 * 24.0f);
    return vec4<f32>(saturate(col_1 + vec3<f32>(((hash21_0(fragCoord_0 + vec2<f32>(frame_0 * 17.0f, frame_0 * 31.0f)) - 0.5f) * 0.15999999642372131f * (1.0f - abs(dot(col_1, vec3<f32>(0.30000001192092896f, 0.5899999737739563f, 0.10999999940395355f)) * 2.0f - 1.0f) * 0.69999998807907104f)))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S13 : f32 = pos_0.x;
    var _S14 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S14 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S14 = pos_0.y;
    }
    var _S15 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S13, _S14), u_0.resolution_0, u_0.time_0) );
    return _S15;
}

