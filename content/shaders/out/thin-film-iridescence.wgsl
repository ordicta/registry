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

fn hash31_0( p_4 : vec3<f32>) -> f32
{
    var _S8 : vec3<f32> = fract(p_4 * vec3<f32>(0.31830990314483643f) + vec3<f32>(0.10000000149011612f)) * vec3<f32>(17.0f);
    var _S9 : f32 = _S8.x;
    var _S10 : f32 = _S8.y;
    var _S11 : f32 = _S8.z;
    return fract(_S9 * _S10 * _S11 * (_S9 + _S10 + _S11));
}

fn vnoise3_0( p_5 : vec3<f32>) -> f32
{
    var i_2 : vec3<f32> = floor(p_5);
    var f_1 : vec3<f32> = fract(p_5);
    var u_2 : vec3<f32> = f_1 * f_1 * (vec3<f32>(3.0f) - vec3<f32>(2.0f) * f_1);
    var _S12 : f32 = u_2.x;
    var _S13 : f32 = u_2.y;
    return mix(mix(mix(hash31_0(i_2), hash31_0(i_2 + vec3<f32>(1.0f, 0.0f, 0.0f)), _S12), mix(hash31_0(i_2 + vec3<f32>(0.0f, 1.0f, 0.0f)), hash31_0(i_2 + vec3<f32>(1.0f, 1.0f, 0.0f)), _S12), _S13), mix(mix(hash31_0(i_2 + vec3<f32>(0.0f, 0.0f, 1.0f)), hash31_0(i_2 + vec3<f32>(1.0f, 0.0f, 1.0f)), _S12), mix(hash31_0(i_2 + vec3<f32>(0.0f, 1.0f, 1.0f)), hash31_0(i_2 + vec3<f32>(1.0f, 1.0f, 1.0f)), _S12), _S13), u_2.z);
}

fn fbm3_0( p_6 : vec3<f32>) -> f32
{
    var _S14 : vec3<f32> = p_6;
    var i_3 : i32 = i32(0);
    var a_3 : f32 = 0.5f;
    var s_3 : f32 = 0.0f;
    loop
    {
        if((i_3 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var s_4 : f32 = s_3 + a_3 * vnoise3_0(_S14);
        var _S15 : vec3<f32> = _S14 * vec3<f32>(2.0299999713897705f) + vec3<f32>(11.699999809265137f);
        var a_4 : f32 = a_3 * 0.5f;
        var _S16 : i32 = i_3 + i32(1);
        _S14 = _S15;
        i_3 = _S16;
        a_3 = a_4;
        s_3 = s_4;
    }
    return s_3;
}

fn tonemap_0( c_1 : vec3<f32>) -> vec3<f32>
{
    var _S17 : vec3<f32> = max(c_1, vec3<f32>(0.0f));
    return _S17 / (vec3<f32>(1.0f) + _S17);
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_0 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 3.0f);
    var rd_0 : vec3<f32> = normalize(vec3<f32>(uv_0, -1.7000000476837158f));
    var bg_0 : vec3<f32> = vec3<f32>(0.019999999552965164f, 0.019999999552965164f, 0.029999999329447746f) + vec3<f32>((0.019999999552965164f * fbm_0(uv_0 * vec2<f32>(3.0f))));
    var b_0 : f32 = dot(ro_0, rd_0);
    var h_0 : f32 = b_0 * b_0 - dot(ro_0, ro_0) + 1.2999999523162842f;
    if((h_0 < 0.0f))
    {
        return vec4<f32>(bg_0, 1.0f);
    }
    var n_0 : vec3<f32> = normalize(ro_0 + rd_0 * vec3<f32>((- b_0 - sqrt(h_0))));
    var _S18 : vec3<f32> = - rd_0;
    var cosT_0 : f32 = saturate(dot(n_0, _S18));
    var _S19 : f32 = n_0.y;
    var _S20 : vec3<f32> = vec3<f32>(0.5f);
    var fres_0 : f32 = 0.039999999105930328f + 0.95999997854232788f * pow(1.0f - cosT_0, 3.0f);
    return vec4<f32>(gammaOut_0(tonemap_0((_S20 - _S20 * cos(vec3<f32>((6.2831854820251465f * (2.6600000858306885f * (380.0f + 260.0f * fbm3_0(n_0 * vec3<f32>(2.0f) + vec3<f32>(0.0f, time_1 * 0.11999999731779099f, time_1 * 0.05000000074505806f)) + 80.0f * sin(_S19 * 6.0f - time_1 * 0.40000000596046448f)) * sqrt(max(1.0f - (1.0f - cosT_0 * cosT_0) / 1.7689001560211182f, 0.0f))))) / vec3<f32>(650.0f, 532.0f, 450.0f) + vec3<f32>(3.1415927410125732f))) * vec3<f32>((0.34999999403953552f + 1.2000000476837158f * fres_0)) + mix(vec3<f32>(0.05000000074505806f, 0.05000000074505806f, 0.079999998211860657f), vec3<f32>(0.30000001192092896f, 0.34999999403953552f, 0.44999998807907104f), vec3<f32>((_S19 * 0.5f + 0.5f))) * vec3<f32>(fres_0) + vec3<f32>((pow(saturate(dot(reflect(- normalize(vec3<f32>(0.5f, 0.69999998807907104f, 0.60000002384185791f)), n_0), _S18)), 120.0f) * 0.80000001192092896f)))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S21 : f32 = pos_0.x;
    var _S22 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S22 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S22 = pos_0.y;
    }
    var _S23 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S21, _S22), u_0.resolution_0, u_0.time_0) );
    return _S23;
}

