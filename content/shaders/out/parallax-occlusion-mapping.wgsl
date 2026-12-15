struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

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

fn brickH_0( uv_0 : vec2<f32>) -> f32
{
    var _S8 : vec2<f32> = uv_0 * vec2<f32>(4.0f, 8.0f);
    var b_0 : vec2<f32> = _S8;
    b_0[i32(0)] = b_0[i32(0)] + modf1_0(floor(_S8.y), 2.0f) * 0.5f;
    var f_1 : vec2<f32> = fract(b_0);
    var _S9 : f32 = f_1.x;
    var _S10 : f32 = f_1.y;
    return smoothstep(0.059999998658895493f, 0.14000000059604645f, min(min(_S9, 1.0f - _S9) * 2.0f, min(_S10, 1.0f - _S10) * 4.0f)) * (0.85000002384185791f + 0.15000000596046448f * fbm_0(uv_0 * vec2<f32>(20.0f)));
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var sh_0 : f32;
    var uv_1 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var ro_0 : vec3<f32> = vec3<f32>(sin(time_1 * 0.30000001192092896f) * 1.5f, 1.6000000238418579f, -1.0f + time_1 * 0.10000000149011612f);
    var rd_0 : vec3<f32> = normalize(vec3<f32>(uv_1.x, uv_1.y - 0.55000001192092896f, 1.2000000476837158f));
    var _S11 : f32 = rd_0.y;
    if((_S11 > -0.0099999997764825821f))
    {
        return vec4<f32>(vec3<f32>(0.10000000149011612f, 0.10000000149011612f, 0.11999999731779099f), 1.0f);
    }
    var t_0 : f32 = -1.6000000238418579f / _S11;
    var v_0 : vec3<f32> = - rd_0;
    var tuv_0 : vec2<f32> = (ro_0 + rd_0 * vec3<f32>(t_0)).xz * vec2<f32>(0.5f);
    var _S12 : vec2<f32> = vec2<f32>(0.11999999731779099f);
    var delta_0 : vec2<f32> = - vec2<f32>(v_0.x, v_0.z) / vec2<f32>(max(v_0.y, 0.15000000596046448f)) * _S12 / vec2<f32>(32.0f);
    var h_0 : f32 = 1.0f - brickH_0(tuv_0);
    var i_2 : i32 = i32(0);
    var cur_0 : f32 = 0.0f;
    var cuv_0 : vec2<f32> = tuv_0;
    loop
    {
        if((i_2 < i32(32)))
        {
        }
        else
        {
            break;
        }
        if((cur_0 >= h_0))
        {
            break;
        }
        var cuv_1 : vec2<f32> = cuv_0 + delta_0;
        var _S13 : f32 = 1.0f - brickH_0(cuv_1);
        var cur_1 : f32 = cur_0 + 0.03125f;
        var _S14 : i32 = i_2 + i32(1);
        h_0 = _S13;
        i_2 = _S14;
        cur_0 = cur_1;
        cuv_0 = cuv_1;
    }
    var prevUv_0 : vec2<f32> = cuv_0 - delta_0;
    var after_0 : f32 = h_0 - cur_0;
    var fuv_0 : vec2<f32> = mix(cuv_0, prevUv_0, vec2<f32>((after_0 / (after_0 - (1.0f - brickH_0(prevUv_0) - cur_0 + 0.03125f) + 9.9999997473787516e-06f))));
    const _S15 : vec2<f32> = vec2<f32>(0.0040000001899898052f, 0.0f);
    const _S16 : vec2<f32> = vec2<f32>(0.0f, 0.0040000001899898052f);
    var g_0 : vec2<f32> = vec2<f32>(brickH_0(fuv_0 + _S15) - brickH_0(fuv_0 - _S15), brickH_0(fuv_0 + _S16) - brickH_0(fuv_0 - _S16)) / vec2<f32>(0.0080000003799796104f);
    var n_0 : vec3<f32> = normalize(vec3<f32>(- g_0.x * 0.11999999731779099f * 2.0f, 1.0f, - g_0.y * 0.11999999731779099f * 2.0f));
    var bh_0 : f32 = brickH_0(fuv_0);
    var _S17 : f32 = fuv_0.y * 8.0f;
    var brick_0 : vec3<f32> = mix(vec3<f32>(0.55000001192092896f, 0.20000000298023224f, 0.11999999731779099f), vec3<f32>(0.69999998807907104f, 0.34999999403953552f, 0.20000000298023224f), vec3<f32>(hash21_0(floor(vec2<f32>(fuv_0.x * 4.0f + modf1_0(floor(_S17), 2.0f) * 0.5f, _S17))))) * vec3<f32>((0.85000002384185791f + 0.30000001192092896f * fbm_0(fuv_0 * vec2<f32>(30.0f))));
    const mortar_0 : vec3<f32> = vec3<f32>(0.55000001192092896f, 0.52999997138977051f, 0.5f);
    var alb_0 : vec3<f32>;
    if((bh_0 < 0.5f))
    {
        alb_0 = mortar_0;
    }
    else
    {
        alb_0 = brick_0;
    }
    var l_0 : vec3<f32> = normalize(vec3<f32>(0.5f, 0.69999998807907104f, 0.40000000596046448f));
    var _S18 : vec2<f32> = l_0.xz / vec2<f32>(max(l_0.y, 0.10000000149011612f)) * _S12 / vec2<f32>(12.0f);
    i_2 = i32(1);
    var suv_0 : vec2<f32> = fuv_0;
    loop
    {
        if((i_2 <= i32(12)))
        {
        }
        else
        {
            sh_0 = 1.0f;
            break;
        }
        var suv_1 : vec2<f32> = suv_0 + _S18;
        var _S19 : f32 = 1.0f - bh_0;
        if(((brickH_0(suv_1)) > (bh_0 + _S19 * 0.0f + f32(i_2) / 12.0f * _S19 + 0.019999999552965164f)))
        {
            sh_0 = 0.34999999403953552f;
            break;
        }
        i_2 = i_2 + i32(1);
        suv_0 = suv_1;
    }
    return vec4<f32>(gammaOut_0(alb_0 * vec3<f32>((0.25f + 0.85000002384185791f * saturate(dot(n_0, l_0)) * sh_0)) * vec3<f32>((1.0f - 0.60000002384185791f * (1.0f - exp(-0.029999999329447746f * t_0 * t_0))))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S20 : f32 = pos_0.x;
    var _S21 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S21 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S21 = pos_0.y;
    }
    var _S22 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S20, _S21), u_0.resolution_0, u_0.time_0) );
    return _S22;
}

