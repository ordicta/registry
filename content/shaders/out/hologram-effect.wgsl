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

fn rot_0( p_1 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_1 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S2 : f32 = p_1.x;
    var _S3 : f32 = p_1.y;
    return vec2<f32>(c_1 * _S2 - s_0 * _S3, s_0 * _S2 + c_1 * _S3);
}

fn sdBox3_0( p_2 : vec3<f32>,  b_0 : vec3<f32>) -> f32
{
    var q_2 : vec3<f32> = abs(p_2) - b_0;
    return length(max(q_2, vec3<f32>(0.0f))) + min(max(q_2.x, max(q_2.y, q_2.z)), 0.0f);
}

fn holoSdf_0( p_3 : vec3<f32>,  t_0 : f32) -> f32
{
    var body_0 : f32 = length((p_3 - vec3<f32>(0.0f, -0.10000000149011612f, 0.0f)) * vec3<f32>(1.0f, 0.75f, 1.0f)) - 0.55000001192092896f;
    var _S4 : vec3<f32> = p_3 - vec3<f32>(0.0f, 0.75f, 0.0f);
    var hd_0 : vec3<f32> = _S4;
    var _S5 : vec2<f32> = rot_0(_S4.xz, sin(t_0 * 0.69999998807907104f) * 0.5f);
    hd_0.x = _S5.x;
    hd_0.z = _S5.y;
    var head_0 : f32 = sdBox3_0(hd_0, vec3<f32>(0.2800000011920929f, 0.2199999988079071f, 0.25f)) - 0.059999998658895493f;
    var _S6 : f32 = 0.10000000149011612f * sin(t_0 * 2.0f);
    var _S7 : vec3<f32> = p_3 - vec3<f32>(-0.69999998807907104f, _S6, 0.0f);
    var armL_0 : vec3<f32> = _S7;
    var _S8 : vec2<f32> = rot_0(_S7.xy, 0.30000001192092896f);
    armL_0.x = _S8.x;
    armL_0.y = _S8.y;
    var _S9 : vec3<f32> = p_3 - vec3<f32>(0.69999998807907104f, 0.0f - _S6, 0.0f);
    var armR_0 : vec3<f32> = _S9;
    var _S10 : vec2<f32> = rot_0(_S9.xy, -0.30000001192092896f);
    armR_0.x = _S10.x;
    armR_0.y = _S10.y;
    const _S11 : vec3<f32> = vec3<f32>(0.10000000149011612f, 0.34999999403953552f, 0.10000000149011612f);
    return min(min(body_0, head_0), min(min(sdBox3_0(armL_0, _S11), sdBox3_0(armR_0, _S11)) - 0.05000000074505806f, length(vec3<f32>(p_3.x, (p_3.y + 1.0f) * 3.0f, p_3.z)) - 0.80000001192092896f));
}

fn tonemap_0( c_2 : vec3<f32>) -> vec3<f32>
{
    var _S12 : vec3<f32> = max(c_2, vec3<f32>(0.0f));
    return _S12 / (vec3<f32>(1.0f) + _S12);
}

fn gammaOut_0( c_3 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_3), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hit_0 : f32;
    var uv_1 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    var _S13 : f32 = floor(time_1 * 12.0f);
    uv_1[i32(0)] = uv_1[i32(0)] + step(0.97000002861022949f, hash21_0(vec2<f32>(floor(fragCoord_0.y / 6.0f), _S13))) * (hash21_0(vec2<f32>(_S13, 3.0f)) - 0.5f) * 0.079999998211860657f;
    const ro_1 : vec3<f32> = vec3<f32>(0.0f, 0.30000001192092896f, 3.5999999046325684f);
    var rd_0 : vec3<f32> = lookDir_0(ro_1, vec3<f32>(0.0f, 0.0f, 0.0f), camRay_0(uv_1, 1.7999999523162842f));
    const col_0 : vec3<f32> = vec3<f32>(0.0099999997764825821f, 0.019999999552965164f, 0.039999999105930328f);
    var i_0 : i32 = i32(0);
    var d_0 : f32 = 0.0f;
    loop
    {
        if((i_0 < i32(80)))
        {
        }
        else
        {
            hit_0 = 0.0f;
            break;
        }
        var h_0 : f32 = holoSdf_0(ro_1 + rd_0 * vec3<f32>(d_0), time_1);
        if((h_0 < 0.0010000000474974513f))
        {
            hit_0 = 1.0f;
            break;
        }
        var d_1 : f32 = d_0 + h_0;
        if((d_1 > 8.0f))
        {
            hit_0 = 0.0f;
            d_0 = d_1;
            break;
        }
        i_0 = i_0 + i32(1);
        d_0 = d_1;
    }
    const holo_0 : vec3<f32> = vec3<f32>(0.20000000298023224f, 0.85000002384185791f, 1.0f);
    var col_1 : vec3<f32>;
    if((hit_0 > 0.5f))
    {
        var p_4 : vec3<f32> = ro_1 + rd_0 * vec3<f32>(d_0);
        const _S14 : vec3<f32> = vec3<f32>(0.0020000000949949026f, 0.0f, 0.0f);
        const _S15 : vec3<f32> = vec3<f32>(0.0f, 0.0020000000949949026f, 0.0f);
        const _S16 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0020000000949949026f);
        var _S17 : f32 = p_4.y;
        col_1 = col_0 + holo_0 * vec3<f32>((0.15000000596046448f + 0.85000002384185791f * pow(1.0f - saturate(dot(normalize(vec3<f32>(holoSdf_0(p_4 + _S14, time_1) - holoSdf_0(p_4 - _S14, time_1), holoSdf_0(p_4 + _S15, time_1) - holoSdf_0(p_4 - _S15, time_1), holoSdf_0(p_4 + _S16, time_1) - holoSdf_0(p_4 - _S16, time_1))), - rd_0)), 1.7999999523162842f))) * vec3<f32>((0.60000002384185791f + 0.40000000596046448f * sin(_S17 * 90.0f - time_1 * 6.0f))) * vec3<f32>((0.89999997615814209f + 0.10000000149011612f * sin(time_1 * 40.0f) * hash21_0(vec2<f32>(floor(time_1 * 20.0f), 1.0f)))) * vec3<f32>((1.0f + smoothstep(0.079999998211860657f, 0.0f, abs(fract(_S17 * 0.40000000596046448f - time_1 * 0.30000001192092896f) - 0.5f)) * 0.80000001192092896f)) + holo_0 * vec3<f32>(0.079999998211860657f);
    }
    else
    {
        col_1 = col_0;
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_1 + holo_0 * vec3<f32>((exp(- abs(uv_1.y + 0.94999998807907104f) * 12.0f) * smoothstep(1.2000000476837158f, 0.20000000298023224f, abs(uv_1.x)))) * vec3<f32>(0.34999999403953552f))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S18 : f32 = pos_0.x;
    var _S19 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S19 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S19 = pos_0.y;
    }
    var _S20 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S18, _S19), u_0.resolution_0, u_0.time_0) );
    return _S20;
}

