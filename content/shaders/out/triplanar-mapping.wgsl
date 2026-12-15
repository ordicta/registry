struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn camRay_0( uv_0 : vec2<f32>,  fov_0 : f32) -> vec3<f32>
{
    return normalize(vec3<f32>(uv_0, fov_0));
}

fn lookDir_0( ro_0 : vec3<f32>,  ta_0 : vec3<f32>,  c_0 : vec3<f32>) -> vec3<f32>
{
    var f_0 : vec3<f32> = normalize(ta_0 - ro_0);
    var r_0 : vec3<f32> = normalize(cross(vec3<f32>(0.0f, 1.0f, 0.0f), f_0));
    return normalize(r_0 * vec3<f32>(c_0.x) + cross(f_0, r_0) * vec3<f32>(c_0.y) + f_0 * vec3<f32>(c_0.z));
}

fn hash31_0( p_0 : vec3<f32>) -> f32
{
    var _S1 : vec3<f32> = fract(p_0 * vec3<f32>(0.31830990314483643f) + vec3<f32>(0.10000000149011612f)) * vec3<f32>(17.0f);
    var _S2 : f32 = _S1.x;
    var _S3 : f32 = _S1.y;
    var _S4 : f32 = _S1.z;
    return fract(_S2 * _S3 * _S4 * (_S2 + _S3 + _S4));
}

fn vnoise3_0( p_1 : vec3<f32>) -> f32
{
    var i_0 : vec3<f32> = floor(p_1);
    var f_1 : vec3<f32> = fract(p_1);
    var u_1 : vec3<f32> = f_1 * f_1 * (vec3<f32>(3.0f) - vec3<f32>(2.0f) * f_1);
    var _S5 : f32 = u_1.x;
    var _S6 : f32 = u_1.y;
    return mix(mix(mix(hash31_0(i_0), hash31_0(i_0 + vec3<f32>(1.0f, 0.0f, 0.0f)), _S5), mix(hash31_0(i_0 + vec3<f32>(0.0f, 1.0f, 0.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 1.0f, 0.0f)), _S5), _S6), mix(mix(hash31_0(i_0 + vec3<f32>(0.0f, 0.0f, 1.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 0.0f, 1.0f)), _S5), mix(hash31_0(i_0 + vec3<f32>(0.0f, 1.0f, 1.0f)), hash31_0(i_0 + vec3<f32>(1.0f, 1.0f, 1.0f)), _S5), _S6), u_1.z);
}

fn fbm3_0( p_2 : vec3<f32>) -> f32
{
    var _S7 : vec3<f32> = p_2;
    var i_1 : i32 = i32(0);
    var a_0 : f32 = 0.5f;
    var s_0 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var s_1 : f32 = s_0 + a_0 * vnoise3_0(_S7);
        var _S8 : vec3<f32> = _S7 * vec3<f32>(2.0299999713897705f) + vec3<f32>(11.699999809265137f);
        var a_1 : f32 = a_0 * 0.5f;
        var _S9 : i32 = i_1 + i32(1);
        _S7 = _S8;
        i_1 = _S9;
        a_0 = a_1;
        s_0 = s_1;
    }
    return s_0;
}

fn cliffSdf_0( p_3 : vec3<f32>) -> f32
{
    return min(p_3.y + 1.0f, length(p_3 * vec3<f32>(0.80000001192092896f, 1.0f, 0.89999997615814209f)) - 1.2999999523162842f + (fbm3_0(p_3 * vec3<f32>(1.6000000238418579f)) - 0.5f) * 0.69999998807907104f + (fbm3_0(p_3 * vec3<f32>(4.0f)) - 0.5f) * 0.15000000596046448f);
}

fn gammaOut_0( c_1 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_1), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn hash22_0( p_4 : vec2<f32>) -> vec2<f32>
{
    var _S10 : f32 = p_4.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S10, p_4.y, _S10) * vec3<f32>(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.xx + q_1.yz) * q_1.zy);
}

fn hash21_0( p_5 : vec2<f32>) -> f32
{
    var _S11 : f32 = p_5.x;
    var q_2 : vec3<f32> = fract(vec3<f32>(_S11, p_5.y, _S11) * vec3<f32>(0.1031000018119812f));
    var q_3 : vec3<f32> = q_2 + vec3<f32>(dot(q_2, q_2.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_3.x + q_3.y) * q_3.z);
}

fn vnoise_0( p_6 : vec2<f32>) -> f32
{
    var i_2 : vec2<f32> = floor(p_6);
    var f_2 : vec2<f32> = fract(p_6);
    var u_2 : vec2<f32> = f_2 * f_2 * (vec2<f32>(3.0f) - vec2<f32>(2.0f) * f_2);
    var _S12 : f32 = u_2.x;
    return mix(mix(hash21_0(i_2), hash21_0(i_2 + vec2<f32>(1.0f, 0.0f)), _S12), mix(hash21_0(i_2 + vec2<f32>(0.0f, 1.0f)), hash21_0(i_2 + vec2<f32>(1.0f, 1.0f)), _S12), u_2.y);
}

fn rot_0( p_7 : vec2<f32>,  a_2 : f32) -> vec2<f32>
{
    var c_2 : f32 = cos(a_2);
    var s_2 : f32 = sin(a_2);
    var _S13 : f32 = p_7.x;
    var _S14 : f32 = p_7.y;
    return vec2<f32>(c_2 * _S13 - s_2 * _S14, s_2 * _S13 + c_2 * _S14);
}

fn fbm_0( p_8 : vec2<f32>) -> f32
{
    var _S15 : vec2<f32> = p_8;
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
        var s_4 : f32 = s_3 + a_3 * vnoise_0(_S15);
        var _S16 : vec2<f32> = rot_0(_S15, 0.5f) * vec2<f32>(2.0199999809265137f) + vec2<f32>(17.0f);
        var a_4 : f32 = a_3 * 0.5f;
        var _S17 : i32 = i_3 + i32(1);
        _S15 = _S16;
        i_3 = _S17;
        a_3 = a_4;
        s_3 = s_4;
    }
    return s_3;
}

fn stonePattern_0( uv_1 : vec2<f32>) -> f32
{
    var _S18 : vec2<f32> = floor(uv_1);
    var _S19 : vec2<f32> = fract(uv_1);
    var md_0 : f32 = 8.0f;
    var md2_0 : f32 = 8.0f;
    var id_0 : f32 = 0.0f;
    var y_0 : i32 = i32(-1);
    loop
    {
        if((y_0 <= i32(1)))
        {
        }
        else
        {
            break;
        }
        var md_1 : f32 = md_0;
        var md2_1 : f32 = md2_0;
        var id_1 : f32 = id_0;
        var x_0 : i32 = i32(-1);
        loop
        {
            if((x_0 <= i32(1)))
            {
            }
            else
            {
                break;
            }
            var g_0 : vec2<f32> = vec2<f32>(f32(x_0), f32(y_0));
            var _S20 : vec2<f32> = _S18 + g_0;
            var r_1 : vec2<f32> = g_0 + hash22_0(_S20) - _S19;
            var d_0 : f32 = dot(r_1, r_1);
            if((d_0 < md_1))
            {
                var _S21 : f32 = hash21_0(_S20);
                var _S22 : f32 = md_1;
                md_1 = d_0;
                md2_1 = _S22;
                id_1 = _S21;
            }
            else
            {
                var md2_2 : f32;
                if((d_0 < md2_1))
                {
                    md2_2 = d_0;
                }
                else
                {
                    md2_2 = md2_1;
                }
                md2_1 = md2_2;
            }
            x_0 = x_0 + i32(1);
        }
        var _S23 : i32 = y_0 + i32(1);
        md_0 = md_1;
        md2_0 = md2_1;
        id_0 = id_1;
        y_0 = _S23;
    }
    return (0.44999998807907104f + 0.40000000596046448f * id_0) * (0.34999999403953552f + 0.64999997615814209f * smoothstep(0.0f, 0.079999998211860657f, sqrt(md2_0) - sqrt(md_0))) * (0.85000002384185791f + 0.30000001192092896f * fbm_0(uv_1 * vec2<f32>(5.0f)));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var a_5 : f32 = time_1 * 0.25f;
    var ro_1 : vec3<f32> = vec3<f32>(sin(a_5) * 4.0f, 1.2999999523162842f, cos(a_5) * 4.0f);
    var rd_0 : vec3<f32> = lookDir_0(ro_1, vec3<f32>(0.0f, 0.0f, 0.0f), camRay_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), 1.7000000476837158f));
    var sky_0 : vec3<f32> = mix(vec3<f32>(0.69999998807907104f, 0.75f, 0.80000001192092896f), vec3<f32>(0.30000001192092896f, 0.44999998807907104f, 0.69999998807907104f), vec3<f32>(saturate(rd_0.y + 0.30000001192092896f)));
    var i_4 : i32 = i32(0);
    var d_1 : f32 = 0.0f;
    loop
    {
        if((i_4 < i32(100)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var h_0 : f32 = cliffSdf_0(ro_1 + rd_0 * vec3<f32>(d_1));
        if((h_0 < 0.0010000000474974513f))
        {
            hit_0 = 1.0f;
            break;
        }
        var d_2 : f32 = d_1 + h_0 * 0.80000001192092896f;
        if((d_2 > 14.0f))
        {
            hit_0 = 0.0f;
            d_1 = d_2;
            break;
        }
        i_4 = i_4 + i32(1);
        d_1 = d_2;
    }
    if((hit_0 < 0.5f))
    {
        return vec4<f32>(gammaOut_0(sky_0), 1.0f);
    }
    var p_9 : vec3<f32> = ro_1 + rd_0 * vec3<f32>(d_1);
    const _S24 : vec3<f32> = vec3<f32>(0.0020000000949949026f, 0.0f, 0.0f);
    const _S25 : vec3<f32> = vec3<f32>(0.0f, 0.0020000000949949026f, 0.0f);
    const _S26 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0020000000949949026f);
    var n_0 : vec3<f32> = normalize(vec3<f32>(cliffSdf_0(p_9 + _S24) - cliffSdf_0(p_9 - _S24), cliffSdf_0(p_9 + _S25) - cliffSdf_0(p_9 - _S25), cliffSdf_0(p_9 + _S26) - cliffSdf_0(p_9 - _S26)));
    var w_0 : vec3<f32> = pow(abs(n_0), vec3<f32>(4.0f, 4.0f, 4.0f));
    var w_1 : vec3<f32> = w_0 / vec3<f32>((w_0.x + w_0.y + w_0.z));
    var _S27 : vec2<f32> = vec2<f32>(1.5f);
    var _S28 : vec2<f32> = p_9.xz;
    var _S29 : f32 = stonePattern_0(p_9.zy * _S27) * w_1.x + stonePattern_0(_S28 * _S27) * w_1.y + stonePattern_0(p_9.xy * _S27) * w_1.z;
    var _S30 : bool = ((p_9.y) < -0.99000000953674316f);
    var tint_0 : vec3<f32>;
    if(_S30)
    {
        tint_0 = vec3<f32>(0.34999999403953552f, 0.40000000596046448f, 0.25f);
    }
    else
    {
        tint_0 = vec3<f32>(0.62000000476837158f, 0.51999998092651367f, 0.41999998688697815f);
    }
    var s_5 : f32;
    if(_S30)
    {
        s_5 = 0.60000002384185791f + 0.40000000596046448f * fbm_0(_S28 * vec2<f32>(3.0f));
    }
    else
    {
        s_5 = _S29;
    }
    return vec4<f32>(gammaOut_0(tint_0 * vec3<f32>(s_5) * vec3<f32>(1.6000000238418579f) * vec3<f32>((0.25f + 0.85000002384185791f * saturate(dot(n_0, normalize(vec3<f32>(0.5f, 0.80000001192092896f, 0.30000001192092896f))))))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S31 : f32 = pos_0.x;
    var _S32 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S32 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S32 = pos_0.y;
    }
    var _S33 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S31, _S32), u_0.resolution_0, u_0.time_0) );
    return _S33;
}

