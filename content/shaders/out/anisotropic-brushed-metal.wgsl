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
    var f_1 : vec2<f32> = fract(p_1);
    var u_1 : vec2<f32> = f_1 * f_1 * (vec2<f32>(3.0f) - vec2<f32>(2.0f) * f_1);
    var _S2 : f32 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2<f32>(1.0f, 0.0f)), _S2), mix(hash21_0(i_0 + vec2<f32>(0.0f, 1.0f)), hash21_0(i_0 + vec2<f32>(1.0f, 1.0f)), _S2), u_1.y);
}

fn tonemap_0( c_1 : vec3<f32>) -> vec3<f32>
{
    var _S3 : vec3<f32> = max(c_1, vec3<f32>(0.0f));
    return _S3 / (vec3<f32>(1.0f) + _S3);
}

fn gammaOut_0( c_2 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_2), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    const ro_1 : vec3<f32> = vec3<f32>(0.0f, 2.5999999046325684f, 3.2000000476837158f);
    var rd_0 : vec3<f32> = lookDir_0(ro_1, vec3<f32>(0.0f, 0.0f, 0.0f), camRay_0((vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y), 1.8999999761581421f));
    const bg_0 : vec3<f32> = vec3<f32>(0.039999999105930328f, 0.045000001788139343f, 0.059999998658895493f);
    var _S4 : f32 = rd_0.y;
    if((_S4 > -0.0099999997764825821f))
    {
        return vec4<f32>(bg_0, 1.0f);
    }
    var p_2 : vec3<f32> = ro_1 + rd_0 * vec3<f32>((-2.5999999046325684f / _S4));
    var r_1 : f32 = length(p_2.xz);
    if((r_1 > 1.6000000238418579f))
    {
        return vec4<f32>(bg_0 + vec3<f32>(0.019999999552965164f, 0.019999999552965164f, 0.019999999552965164f) * vec3<f32>((1.0f - saturate(r_1 / 5.0f))), 1.0f);
    }
    const n_0 : vec3<f32> = vec3<f32>(0.0f, 1.0f, 0.0f);
    var ang_0 : f32 = atan2(p_2.z, p_2.x) + time_1 * 0.25f;
    var _S5 : f32 = sin(ang_0);
    var _S6 : f32 = cos(ang_0);
    var grain_0 : f32 = vnoise_0(vec2<f32>(ang_0 * 60.0f, r_1 * 3.0f)) * 0.5f + vnoise_0(vec2<f32>(ang_0 * 140.0f, r_1 * 2.0f)) * 0.5f;
    var _S7 : f32 = time_1 * 0.40000000596046448f;
    var l_0 : vec3<f32> = normalize(vec3<f32>(sin(_S7) * 0.80000001192092896f, 0.89999997615814209f, cos(_S7) * 0.80000001192092896f));
    var tdoth_0 : f32 = dot(normalize(vec3<f32>(- _S5, 0.0f, _S6) + n_0 * vec3<f32>(0.0f) + vec3<f32>(_S6, 0.0f, _S5) * vec3<f32>((grain_0 - 0.5f)) * vec3<f32>(0.079999998211860657f)), normalize(l_0 + - rd_0));
    var sinTH_0 : f32 = sqrt(max(1.0f - tdoth_0 * tdoth_0, 0.0f));
    var _S8 : vec3<f32> = vec3<f32>((1.0f - smoothstep(1.5f, 1.6000000238418579f, r_1)));
    return vec4<f32>(gammaOut_0(tonemap_0(mix(bg_0, (vec3<f32>(0.56000000238418579f, 0.56999999284744263f, 0.60000002384185791f) * vec3<f32>((0.11999999731779099f + 0.44999998807907104f * saturate(dot(n_0, l_0)))) + vec3<f32>(1.0f, 0.98000001907348633f, 0.94999998807907104f) * vec3<f32>((pow(sinTH_0, 90.0f) * (0.60000002384185791f + 0.80000001192092896f * grain_0) * 1.2999999523162842f + pow(sinTH_0, 12.0f) * 0.15000000596046448f)) * _S8) * vec3<f32>((0.85000002384185791f + 0.15000000596046448f * smoothstep(0.0f, 0.30000001192092896f, r_1))), _S8) * vec3<f32>(1.2999999523162842f))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S9 : f32 = pos_0.x;
    var _S10 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S10 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S10 = pos_0.y;
    }
    var _S11 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S9, _S10), u_0.resolution_0, u_0.time_0) );
    return _S11;
}

