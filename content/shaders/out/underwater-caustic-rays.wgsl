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

fn waterSurf_0( p_4 : vec2<f32>,  t_0 : f32) -> f32
{
    return fbm_0(p_4 * vec2<f32>(0.80000001192092896f) + vec2<f32>(t_0 * 0.15000000596046448f, t_0 * 0.10000000149011612f)) * 0.5f + 0.15000000596046448f * sin(p_4.x * 3.0f + t_0) * sin(p_4.y * 2.2999999523162842f - t_0 * 0.69999998807907104f);
}

fn causticAt_0( p_5 : vec2<f32>,  t_1 : f32) -> f32
{
    const _S8 : vec2<f32> = vec2<f32>(0.079999998211860657f, 0.0f);
    const _S9 : vec2<f32> = vec2<f32>(0.0f, 0.079999998211860657f);
    return pow(1.0f / (1.0f + max((waterSurf_0(p_5 + _S8, t_1) + waterSurf_0(p_5 - _S8, t_1) + waterSurf_0(p_5 + _S9, t_1) + waterSurf_0(p_5 - _S9, t_1) - 4.0f * waterSurf_0(p_5, t_1)) / 0.006399999838322401f, -0.94999998807907104f) * 0.60000002384185791f + 0.60000002384185791f), 4.0f) * 1.5f;
}

fn tonemap_0( c_1 : vec3<f32>) -> vec3<f32>
{
    var _S10 : vec3<f32> = max(c_1, vec3<f32>(0.0f));
    return _S10 / (vec3<f32>(1.0f) + _S10);
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_0 : vec3<f32> = vec3<f32>(0.0f, -3.0f, 0.0f);
    var rd_0 : vec3<f32> = normalize(vec3<f32>(uv_0.x, 1.1000000238418579f, uv_0.y + 0.20000000298023224f));
    var sun_0 : vec3<f32> = normalize(vec3<f32>(0.20000000298023224f, 1.0f, 0.30000001192092896f));
    const water_0 : vec3<f32> = vec3<f32>(0.0f, 0.2199999988079071f, 0.34999999403953552f);
    var _S11 : vec3<f32> = water_0 * vec3<f32>(0.40000000596046448f);
    var _S12 : f32 = rd_0.y;
    var col_0 : vec3<f32>;
    if((_S12 > 0.0099999997764825821f))
    {
        var t_2 : f32 = 3.0f / _S12;
        col_0 = ro_0 + rd_0 * vec3<f32>(t_2);
        var t_3 : f32 = t_2;
        var i_2 : i32 = i32(0);
        loop
        {
            if((i_2 < i32(3)))
            {
            }
            else
            {
                break;
            }
            var t_4 : f32 = (waterSurf_0(col_0.xz, time_1) * 0.30000001192092896f - -3.0f) / _S12;
            var _S13 : vec3<f32> = ro_0 + rd_0 * vec3<f32>(t_4);
            var _S14 : i32 = i_2 + i32(1);
            col_0 = _S13;
            t_3 = t_4;
            i_2 = _S14;
        }
        var _S15 : vec2<f32> = col_0.xz;
        const _S16 : vec2<f32> = vec2<f32>(0.05000000074505806f, 0.0f);
        const _S17 : vec2<f32> = vec2<f32>(0.0f, 0.05000000074505806f);
        var grad_0 : vec2<f32> = vec2<f32>(waterSurf_0(_S15 + _S16, time_1) - waterSurf_0(_S15 - _S16, time_1), waterSurf_0(_S15 + _S17, time_1) - waterSurf_0(_S15 - _S17, time_1)) * vec2<f32>(0.30000001192092896f) / vec2<f32>(0.10000000149011612f);
        var n_0 : vec3<f32> = normalize(vec3<f32>(- grad_0.x, 1.0f, - grad_0.y));
        var rr_0 : vec3<f32> = refract(rd_0, - n_0, 1.3329999446868896f);
        var above_0 : vec3<f32>;
        if(((dot(rr_0, rr_0)) < 0.0099999997764825821f))
        {
            above_0 = vec3<f32>(0.40000000596046448f, 0.69999998807907104f, 0.80000001192092896f);
        }
        else
        {
            above_0 = mix(vec3<f32>(0.25f, 0.55000001192092896f, 0.75f), vec3<f32>(0.05000000074505806f, 0.25f, 0.60000002384185791f), vec3<f32>(saturate(rr_0.y))) + vec3<f32>(8.0f, 7.5f, 6.0f) * vec3<f32>(pow(saturate(dot(rr_0, sun_0)), 300.0f));
        }
        var col_1 : vec3<f32> = mix(above_0, water_0 * vec3<f32>(0.60000002384185791f), vec3<f32>(((0.019999999552965164f + 0.98000001907348633f * pow(1.0f - saturate(dot(n_0, rd_0)), 4.0f)) * 0.60000002384185791f))) + vec3<f32>(causticAt_0(_S15, time_1)) * vec3<f32>(0.60000002384185791f, 0.89999997615814209f, 0.85000002384185791f) * vec3<f32>(0.89999997615814209f);
        i_2 = i32(1);
        var rays_0 : f32 = 0.0f;
        loop
        {
            if((i_2 <= i32(12)))
            {
            }
            else
            {
                break;
            }
            var _S18 : f32 = f32(i_2);
            var q_2 : vec3<f32> = ro_0 + rd_0 * vec3<f32>((t_3 * _S18 / 12.0f));
            var rays_1 : f32 = rays_0 + causticAt_0(q_2.xz - sun_0.xz * vec2<f32>(q_2.y) / vec2<f32>(sun_0.y) * vec2<f32>(0.0f), time_1) * (1.0f - _S18 / 12.0f);
            i_2 = i_2 + i32(1);
            rays_0 = rays_1;
        }
        col_0 = mix(water_0 * vec3<f32>(0.34999999403953552f), col_1 + vec3<f32>((rays_0 / 12.0f)) * vec3<f32>(0.25f, 0.44999998807907104f, 0.44999998807907104f) * vec3<f32>(0.80000001192092896f), vec3<f32>(exp(- t_3 * 0.090000003576278687f)));
    }
    else
    {
        col_0 = _S11;
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_0)), 1.0f);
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

