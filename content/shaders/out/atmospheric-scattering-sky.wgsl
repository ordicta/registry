struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn raySphere2_0( ro_0 : vec3<f32>,  rd_0 : vec3<f32>,  r_0 : f32) -> vec2<f32>
{
    var b_0 : f32 = dot(ro_0, rd_0);
    var h_0 : f32 = b_0 * b_0 - (dot(ro_0, ro_0) - r_0 * r_0);
    if((h_0 < 0.0f))
    {
        return vec2<f32>(1.0e+09f, -1.0e+09f);
    }
    var h_1 : f32 = sqrt(h_0);
    var _S1 : f32 = - b_0;
    return vec2<f32>(_S1 - h_1, _S1 + h_1);
}

fn atmosphere_0( ro_1 : vec3<f32>,  rd_1 : vec3<f32>,  sun_0 : vec3<f32>) -> vec3<f32>
{
    var blocked_0 : bool;
    var at_0 : vec2<f32> = raySphere2_0(ro_1, rd_1, 6.471e+06f);
    var _S2 : f32 = at_0.y;
    if((_S2 < 0.0f))
    {
        return vec3<f32>(0.0f, 0.0f, 0.0f);
    }
    var _S3 : f32 = raySphere2_0(ro_1, rd_1, 6.371e+06f).x;
    var tEnd_0 : f32;
    if((_S3 > 0.0f))
    {
        tEnd_0 = min(_S2, _S3);
    }
    else
    {
        tEnd_0 = _S2;
    }
    var _S4 : f32 = max(at_0.x, 0.0f);
    var _S5 : f32 = (tEnd_0 - _S4) / 16.0f;
    const br_0 : vec3<f32> = vec3<f32>(5.80000005356851034e-06f, 1.3500000022759195e-05f, 3.310000101919286e-05f);
    var mu_0 : f32 = dot(rd_1, sun_0);
    var _S6 : f32 = 1.0f + mu_0 * mu_0;
    var pr_0 : f32 = 0.059683103114366531f * _S6;
    var pm_0 : f32 = 0.11936620622873306f * (0.42239999771118164f * _S6) / (2.5776000022888184f * pow(1.5776000022888184f - 1.5199999809265137f * mu_0, 1.5f));
    const _S7 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0f);
    var i_0 : i32 = i32(0);
    var odR_0 : f32 = 0.0f;
    var odM_0 : f32 = 0.0f;
    var sumR_0 : vec3<f32> = _S7;
    var sumM_0 : vec3<f32> = _S7;
    loop
    {
        if((i_0 < i32(16)))
        {
        }
        else
        {
            break;
        }
        var p_0 : vec3<f32> = ro_1 + rd_1 * vec3<f32>((_S4 + (f32(i_0) + 0.5f) * _S5));
        var _S8 : f32 = - (length(p_0) - 6.371e+06f);
        var hr_0 : f32 = exp(_S8 / 8000.0f) * _S5;
        var hm_0 : f32 = exp(_S8 / 1200.0f) * _S5;
        var odR_1 : f32 = odR_0 + hr_0;
        var odM_1 : f32 = odM_0 + hm_0;
        var _S9 : f32 = raySphere2_0(p_0, sun_0, 6.471e+06f).y / 8.0f;
        var j_0 : i32 = i32(0);
        var odRl_0 : f32 = 0.0f;
        var odMl_0 : f32 = 0.0f;
        loop
        {
            if((j_0 < i32(8)))
            {
            }
            else
            {
                blocked_0 = false;
                break;
            }
            var hq_0 : f32 = length(p_0 + sun_0 * vec3<f32>((f32(j_0) + 0.5f)) * vec3<f32>(_S9)) - 6.371e+06f;
            if((hq_0 < 0.0f))
            {
                blocked_0 = true;
                break;
            }
            var _S10 : f32 = - hq_0;
            var odRl_1 : f32 = odRl_0 + exp(_S10 / 8000.0f) * _S9;
            var odMl_1 : f32 = odMl_0 + exp(_S10 / 1200.0f) * _S9;
            j_0 = j_0 + i32(1);
            odRl_0 = odRl_1;
            odMl_0 = odMl_1;
        }
        if(blocked_0)
        {
            i_0 = i_0 + i32(1);
            odR_0 = odR_1;
            odM_0 = odM_1;
            continue;
        }
        var att_0 : vec3<f32> = exp(- (br_0 * vec3<f32>((odR_1 + odRl_0)) + vec3<f32>((2.3099999452824704e-05f * (odM_1 + odMl_0)))));
        var sumM_1 : vec3<f32> = sumM_0 + vec3<f32>(hm_0) * att_0;
        sumR_0 = sumR_0 + vec3<f32>(hr_0) * att_0;
        sumM_0 = sumM_1;
        i_0 = i_0 + i32(1);
        odR_0 = odR_1;
        odM_0 = odM_1;
    }
    return vec3<f32>(22.0f) * (sumR_0 * br_0 * vec3<f32>(pr_0) + sumM_0 * vec3<f32>(2.0999999833293259e-05f) * vec3<f32>(pm_0));
}

fn tonemap_0( c_0 : vec3<f32>) -> vec3<f32>
{
    var _S11 : vec3<f32> = max(c_0, vec3<f32>(0.0f));
    return _S11 / (vec3<f32>(1.0f) + _S11);
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var rd_2 : vec3<f32> = normalize(vec3<f32>(uv_0.x, uv_0.y + 0.31999999284744263f, 1.2999999523162842f));
    var sun_1 : vec3<f32> = normalize(vec3<f32>(0.34999999403953552f, 0.55000001192092896f * sin(time_1 * 0.11999999731779099f) + 0.25f, 1.0f));
    const ro_2 : vec3<f32> = vec3<f32>(0.0f, 6.371002e+06f, 0.0f);
    var _S12 : f32 = rd_2.y;
    var col_0 : vec3<f32>;
    if((_S12 < 0.0f))
    {
        col_0 = mix(atmosphere_0(ro_2, normalize(vec3<f32>(rd_2.x, 0.0010000000474974513f, rd_2.z)), sun_1) * vec3<f32>(0.5f), vec3<f32>(0.079999998211860657f, 0.090000003576278687f, 0.070000000298023224f) * vec3<f32>((1.0f + saturate(sun_1.y) * 2.0f)), vec3<f32>(saturate(- _S12 * 6.0f)));
    }
    else
    {
        col_0 = atmosphere_0(ro_2, rd_2, sun_1);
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

