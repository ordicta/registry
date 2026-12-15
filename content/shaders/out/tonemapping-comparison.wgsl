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

fn palette_0( t_0 : f32,  a_3 : vec3<f32>,  b_0 : vec3<f32>,  c_1 : vec3<f32>,  d_0 : vec3<f32>) -> vec3<f32>
{
    return a_3 + b_0 * cos(vec3<f32>(6.2831854820251465f) * (c_1 * vec3<f32>(t_0) + d_0));
}

fn rainbow_0( t_1 : f32) -> vec3<f32>
{
    const _S8 : vec3<f32> = vec3<f32>(0.5f, 0.5f, 0.5f);
    return palette_0(t_1, _S8, _S8, vec3<f32>(1.0f, 1.0f, 1.0f), vec3<f32>(0.0f, 0.33000001311302185f, 0.67000001668930054f));
}

fn hdrScene_0( p_4 : vec2<f32>,  t_2 : f32) -> vec3<f32>
{
    var rd_0 : vec3<f32> = normalize(vec3<f32>(p_4, 1.3999999761581421f));
    var sd_0 : f32 = dot(rd_0, normalize(vec3<f32>(0.30000001192092896f * sin(t_2 * 0.20000000298023224f), 0.25f, 1.0f)));
    var col_0 : vec3<f32> = mix(vec3<f32>(0.89999997615814209f, 0.69999998807907104f, 0.5f), vec3<f32>(0.15000000596046448f, 0.34999999403953552f, 0.89999997615814209f), vec3<f32>(saturate(rd_0.y * 1.5f + 0.20000000298023224f))) * vec3<f32>(0.80000001192092896f) + vec3<f32>(1.0f, 0.85000002384185791f, 0.60000002384185791f) * vec3<f32>(pow(saturate(sd_0), 32.0f)) * vec3<f32>(4.0f) + vec3<f32>(40.0f, 36.0f, 28.0f) * vec3<f32>(smoothstep(0.99849998950958252f, 0.99919998645782471f, sd_0));
    var _S9 : f32 = p_4.y;
    var col_1 : vec3<f32>;
    if((_S9 < -0.25f))
    {
        var z_0 : f32 = 0.40000000596046448f / (- _S9 + 0.0010000000474974513f);
        col_1 = mix(vec3<f32>(0.25f, 0.18000000715255737f, 0.10000000149011612f), vec3<f32>(0.60000002384185791f, 0.5f, 0.30000001192092896f), vec3<f32>(fbm_0(vec2<f32>(p_4.x * z_0, z_0) * vec2<f32>(1.5f)))) * vec3<f32>(1.2000000476837158f);
    }
    else
    {
        col_1 = col_0;
    }
    var i_2 : i32 = i32(0);
    loop
    {
        if((i_2 < i32(4)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_2);
        var _S10 : vec3<f32> = mix(col_1, rainbow_0(fi_0 * 0.20000000298023224f + 0.05000000074505806f) * vec3<f32>((2.0f + fi_0 * 6.0f)), vec3<f32>(smoothstep(0.019999999552965164f, -0.019999999552965164f, length((p_4 - vec2<f32>(-1.2000000476837158f + fi_0 * 0.80000001192092896f, -0.05000000074505806f + 0.10000000149011612f * sin(fi_0 * 2.0f))) / vec2<f32>(0.2199999988079071f, 0.30000001192092896f)) - 1.0f)));
        i_2 = i_2 + i32(1);
        col_1 = _S10;
    }
    return col_1;
}

fn acesFit_0( x_0 : vec3<f32>) -> vec3<f32>
{
    return saturate(x_0 * (vec3<f32>(2.5099999904632568f) * x_0 + vec3<f32>(0.029999999329447746f)) / (x_0 * (vec3<f32>(2.4300000667572021f) * x_0 + vec3<f32>(0.5899999737739563f)) + vec3<f32>(0.14000000059604645f)));
}

fn agxLike_0( c_2 : vec3<f32>) -> vec3<f32>
{
    var v_0 : vec3<f32> = clamp((log2(max(c_2, vec3<f32>(9.99999997475242708e-07f))) + vec3<f32>(12.470000267028809f)) / vec3<f32>(16.5f), vec3<f32>(0.0f), vec3<f32>(1.0f));
    var _S11 : vec3<f32> = vec3<f32>(2.0f);
    var _S12 : vec3<f32> = vec3<f32>(3.0f);
    var s_3 : vec3<f32> = v_0 * v_0 * (_S12 - _S11 * v_0);
    var _S13 : vec3<f32> = vec3<f32>(0.5f);
    return pow(s_3 * s_3 * (_S12 - _S11 * s_3) * _S13 + s_3 * _S13, vec3<f32>(2.2000000476837158f, 2.2000000476837158f, 2.2000000476837158f));
}

fn gammaOut_0( c_3 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_3), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var _S14 : f32 = fragCoord_0.x;
    var _S15 : f32 = res_0.x;
    var panel_0 : f32 = floor(_S14 / _S15 * 4.0f);
    var _S16 : vec3<f32> = hdrScene_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), time_1);
    var col_2 : vec3<f32>;
    if((panel_0 < 0.5f))
    {
        col_2 = saturate(_S16);
    }
    else
    {
        if((panel_0 < 1.5f))
        {
            col_2 = _S16 / (vec3<f32>(1.0f) + _S16);
        }
        else
        {
            if((panel_0 < 2.5f))
            {
                col_2 = acesFit_0(_S16);
            }
            else
            {
                col_2 = agxLike_0(_S16 * vec3<f32>(1.5f));
            }
        }
    }
    var _S17 : vec3<f32> = gammaOut_0(col_2);
    var _S18 : bool;
    if(((min(fract(_S14 / _S15 * 4.0f), 1.0f - fract(_S14 / _S15 * 4.0f)) * _S15 / 4.0f) < 1.0f))
    {
        _S18 = (panel_0 > 0.5f);
    }
    else
    {
        _S18 = false;
    }
    var outc_0 : vec3<f32>;
    if(_S18)
    {
        outc_0 = vec3<f32>(0.019999999552965164f, 0.019999999552965164f, 0.019999999552965164f);
    }
    else
    {
        outc_0 = _S17;
    }
    return vec4<f32>(outc_0, 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S19 : f32 = pos_0.x;
    var _S20 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S20 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S20 = pos_0.y;
    }
    var _S21 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S19, _S20), u_0.resolution_0, u_0.time_0) );
    return _S21;
}

