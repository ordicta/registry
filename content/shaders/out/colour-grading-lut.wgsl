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

fn sdBox3_0( p_4 : vec3<f32>,  b_0 : vec3<f32>) -> f32
{
    var q_2 : vec3<f32> = abs(p_4) - b_0;
    return length(max(q_2, vec3<f32>(0.0f))) + min(max(q_2.x, max(q_2.y, q_2.z)), 0.0f);
}

fn gradeScene_0( p_5 : vec2<f32>,  t_0 : f32) -> vec3<f32>
{
    var rd_0 : vec3<f32> = normalize(vec3<f32>(p_5, 1.5f));
    var col_0 : vec3<f32> = mix(vec3<f32>(0.75f, 0.80000001192092896f, 0.85000002384185791f), vec3<f32>(0.25f, 0.44999998807907104f, 0.80000001192092896f), vec3<f32>(saturate(rd_0.y * 2.0f))) + vec3<f32>(1.0f, 0.89999997615814209f, 0.69999998807907104f) * vec3<f32>(pow(saturate(dot(rd_0, normalize(vec3<f32>(-0.40000000596046448f, 0.30000001192092896f, 1.0f)))), 80.0f)) * vec3<f32>(0.80000001192092896f);
    var _S8 : f32 = p_5.x;
    var near_0 : f32 = 0.10000000149011612f * sin(_S8 * 1.2999999523162842f + t_0 * 0.10000000149011612f) - 0.25f;
    var _S9 : f32 = p_5.y;
    var col_1 : vec3<f32>;
    if((_S9 < (0.11999999731779099f * sin(_S8 * 2.0f + 1.0f) + 0.05000000074505806f * sin(_S8 * 5.3000001907348633f) + 0.10000000149011612f)))
    {
        col_1 = mix(vec3<f32>(0.34999999403953552f, 0.44999998807907104f, 0.40000000596046448f), vec3<f32>(0.5f, 0.55000001192092896f, 0.5f), vec3<f32>(fbm_0(vec2<f32>(_S8 * 3.0f, _S9 * 6.0f))));
    }
    else
    {
        col_1 = col_0;
    }
    if((_S9 < near_0))
    {
        col_1 = mix(vec3<f32>(0.15000000596046448f, 0.34999999403953552f, 0.11999999731779099f), vec3<f32>(0.40000000596046448f, 0.5f, 0.20000000298023224f), vec3<f32>(fbm_0(vec2<f32>(_S8 * 4.0f, _S9 * 8.0f))));
    }
    else
    {
    }
    var q_3 : vec2<f32> = p_5 - vec2<f32>(0.60000002384185791f, -0.05000000074505806f);
    var house_0 : f32 = sdBox3_0(vec3<f32>(q_3 - vec2<f32>(0.0f, -0.11999999731779099f), 0.0f), vec3<f32>(0.25f, 0.15000000596046448f, 1.0f));
    var _S10 : f32 = abs(q_3.x);
    var _S11 : f32 = q_3.y;
    var _S12 : bool;
    if(((_S10 + (_S11 - 0.029999999329447746f) * 1.2000000476837158f - 0.25f) < 0.0f))
    {
        _S12 = (_S11 > 0.0f);
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_1 = vec3<f32>(0.55000001192092896f, 0.15000000596046448f, 0.10000000149011612f);
    }
    else
    {
    }
    if((house_0 < 0.0f))
    {
        col_1 = vec3<f32>(0.85000002384185791f, 0.80000001192092896f, 0.64999997615814209f);
    }
    else
    {
    }
    if((_S10 < 0.05000000074505806f))
    {
        _S12 = (_S11 < -0.11999999731779099f);
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        _S12 = (_S11 > -0.27000001072883606f);
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_1 = vec3<f32>(0.30000001192092896f, 0.18000000715255737f, 0.10000000149011612f);
    }
    else
    {
    }
    var tc_0 : vec2<f32> = p_5 - vec2<f32>(-0.80000001192092896f, -0.10000000149011612f);
    if(((abs(tc_0.x)) < 0.029999999329447746f))
    {
        _S12 = ((tc_0.y) < 0.0f);
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        _S12 = ((tc_0.y) > -0.25f);
    }
    else
    {
        _S12 = false;
    }
    if(_S12)
    {
        col_1 = vec3<f32>(0.30000001192092896f, 0.20000000298023224f, 0.11999999731779099f);
    }
    else
    {
    }
    if(((length((tc_0 - vec2<f32>(0.0f, 0.079999998211860657f)) * vec2<f32>(1.0f, 0.80000001192092896f)) - 0.20000000298023224f - 0.029999999329447746f * fbm_0(tc_0 * vec2<f32>(10.0f))) < 0.0f))
    {
        col_1 = vec3<f32>(0.11999999731779099f, 0.37999999523162842f, 0.15000000596046448f);
    }
    else
    {
    }
    return col_1;
}

fn warmGrade_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return saturate(c_1 * vec3<f32>(1.1499999761581421f, 0.98000001907348633f, 0.77999997138977051f) + vec3<f32>(0.059999998658895493f, 0.019999999552965164f, -0.019999999552965164f) * vec3<f32>((1.0f - dot(c_1, vec3<f32>(0.30000001192092896f, 0.5899999737739563f, 0.10999999940395355f)))));
}

fn tealOrange_0( c_2 : vec3<f32>) -> vec3<f32>
{
    const _S13 : vec3<f32> = vec3<f32>(0.30000001192092896f, 0.5899999737739563f, 0.10999999940395355f);
    var l_0 : f32 = dot(c_2, _S13);
    var g_0 : vec3<f32> = c_2 + vec3<f32>(0.0f, 0.11999999731779099f, 0.15999999642372131f) * vec3<f32>((1.0f - l_0)) + vec3<f32>(0.15999999642372131f, 0.059999998658895493f, -0.10000000149011612f) * vec3<f32>(l_0);
    var lg_0 : f32 = dot(g_0, _S13);
    return saturate(mix(vec3<f32>(lg_0, lg_0, lg_0), g_0, vec3<f32>(1.2000000476837158f)));
}

fn fadedFilm_0( c_3 : vec3<f32>) -> vec3<f32>
{
    var l_1 : f32 = dot(c_3, vec3<f32>(0.30000001192092896f, 0.5899999737739563f, 0.10999999940395355f));
    return saturate(mix(vec3<f32>(l_1, l_1, l_1), c_3, vec3<f32>(0.55000001192092896f)) * vec3<f32>(0.75f) + vec3<f32>(0.15999999642372131f) + vec3<f32>(0.019999999552965164f, 0.0099999997764825821f, 0.029999999329447746f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var c_4 : vec3<f32> = gradeScene_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), time_1);
    var _S14 : f32 = fragCoord_0.x;
    var _S15 : f32 = res_0.x;
    var panel_0 : f32 = floor(_S14 / _S15 * 4.0f);
    var g_1 : vec3<f32>;
    if((panel_0 < 0.5f))
    {
        g_1 = c_4;
    }
    else
    {
        if((panel_0 < 1.5f))
        {
            g_1 = warmGrade_0(c_4);
        }
        else
        {
            if((panel_0 < 2.5f))
            {
                g_1 = tealOrange_0(c_4);
            }
            else
            {
                g_1 = fadedFilm_0(c_4);
            }
        }
    }
    var _S16 : bool;
    if(((min(fract(_S14 / _S15 * 4.0f), 1.0f - fract(_S14 / _S15 * 4.0f)) * _S15 / 4.0f) < 1.0f))
    {
        _S16 = (panel_0 > 0.5f);
    }
    else
    {
        _S16 = false;
    }
    if(_S16)
    {
        g_1 = vec3<f32>(0.019999999552965164f, 0.019999999552965164f, 0.019999999552965164f);
    }
    else
    {
    }
    return vec4<f32>(g_1, 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S17 : f32 = pos_0.x;
    var _S18 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S18 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S18 = pos_0.y;
    }
    var _S19 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S17, _S18), u_0.resolution_0, u_0.time_0) );
    return _S19;
}

