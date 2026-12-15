struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn sphHit_0( ro_0 : vec3<f32>,  rd_0 : vec3<f32>,  c_0 : vec3<f32>,  r_0 : f32) -> f32
{
    var oc_0 : vec3<f32> = ro_0 - c_0;
    var b_0 : f32 = dot(oc_0, rd_0);
    var h_0 : f32 = b_0 * b_0 - dot(oc_0, oc_0) + r_0 * r_0;
    if((h_0 < 0.0f))
    {
        return -1.0f;
    }
    return - b_0 - sqrt(h_0);
}

fn fresnelSchlick_0( vh_0 : f32,  f0_0 : vec3<f32>) -> vec3<f32>
{
    return f0_0 + (vec3<f32>(1.0f) - f0_0) * vec3<f32>(pow(saturate(1.0f - vh_0), 5.0f));
}

fn ggxD_0( nh_0 : f32,  a_0 : f32) -> f32
{
    var a2_0 : f32 = a_0 * a_0;
    var d_0 : f32 = nh_0 * nh_0 * (a2_0 - 1.0f) + 1.0f;
    return a2_0 / max(3.1415927410125732f * d_0 * d_0, 9.99999997475242708e-07f);
}

fn smithG1_0( nx_0 : f32,  a_1 : f32) -> f32
{
    var a2_1 : f32 = a_1 * a_1;
    return 2.0f * nx_0 / max(nx_0 + sqrt(a2_1 + (1.0f - a2_1) * nx_0 * nx_0), 9.99999997475242708e-07f);
}

fn pbrLight_0( n_0 : vec3<f32>,  v_0 : vec3<f32>,  l_0 : vec3<f32>,  albedo_0 : vec3<f32>,  rough_0 : f32,  metal_0 : f32) -> vec3<f32>
{
    var h_1 : vec3<f32> = normalize(v_0 + l_0);
    var nl_0 : f32 = saturate(dot(n_0, l_0));
    var _S1 : f32 = max(dot(n_0, v_0), 0.0010000000474974513f);
    var _S2 : f32 = max(rough_0 * rough_0, 0.0020000000949949026f);
    var F_0 : vec3<f32> = fresnelSchlick_0(saturate(dot(v_0, h_1)), mix(vec3<f32>(0.039999999105930328f, 0.039999999105930328f, 0.039999999105930328f), albedo_0, vec3<f32>(metal_0)));
    return ((vec3<f32>(1.0f) - F_0) * vec3<f32>((1.0f - metal_0)) * albedo_0 / vec3<f32>(3.1415927410125732f) + F_0 * vec3<f32>(ggxD_0(saturate(dot(n_0, h_1)), _S2)) * vec3<f32>((smithG1_0(nl_0, _S2) * smithG1_0(_S1, _S2))) / vec3<f32>(max(4.0f * nl_0 * _S1, 9.9999997473787516e-05f))) * vec3<f32>(nl_0);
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
    var bc_0 : vec3<f32>;
    var uv_0 : vec2<f32> = (vec2<f32>(2.0f) * fragCoord_0 - res_0) / vec2<f32>(res_0.y);
    const ro_1 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 6.0f);
    var rd_1 : vec3<f32> = normalize(vec3<f32>(uv_0, -3.4000000953674316f));
    const _S4 : vec3<f32> = vec3<f32>(0.0f, 0.0f, 0.0f);
    var best_0 : f32 = 1.0e+09f;
    var bi_0 : f32 = -1.0f;
    var bc_1 : vec3<f32> = _S4;
    var br_0 : f32 = 0.0f;
    var bj_0 : f32 = 0.0f;
    var j_0 : i32 = i32(0);
    loop
    {
        if((j_0 < i32(2)))
        {
        }
        else
        {
            break;
        }
        var best_1 : f32 = best_0;
        var bi_1 : f32 = bi_0;
        bc_0 = bc_1;
        var br_1 : f32 = br_0;
        var bj_1 : f32 = bj_0;
        var i_0 : i32 = i32(0);
        loop
        {
            if((i_0 < i32(5)))
            {
            }
            else
            {
                break;
            }
            var _S5 : f32 = f32(i_0);
            var _S6 : f32 = f32(j_0);
            var c_3 : vec3<f32> = vec3<f32>(-2.4000000953674316f + 1.2000000476837158f * _S5, -0.64999997615814209f + 1.2999999523162842f * _S6 + 0.05000000074505806f * sin(time_1 * 0.80000001192092896f + _S5), 0.0f);
            var t_0 : f32 = sphHit_0(ro_1, rd_1, c_3, 0.51999998092651367f);
            var _S7 : bool;
            if((t_0 > 0.0f))
            {
                _S7 = (t_0 < best_1);
            }
            else
            {
                _S7 = false;
            }
            if(_S7)
            {
                best_1 = t_0;
                bi_1 = _S5;
                bc_0 = c_3;
                br_1 = 0.51999998092651367f;
                bj_1 = _S6;
            }
            i_0 = i_0 + i32(1);
        }
        var _S8 : i32 = j_0 + i32(1);
        best_0 = best_1;
        bi_0 = bi_1;
        bc_1 = bc_0;
        br_0 = br_1;
        bj_0 = bj_1;
        j_0 = _S8;
    }
    var sun_0 : vec3<f32> = normalize(vec3<f32>(sin(time_1 * 0.30000001192092896f) * 0.60000002384185791f, 0.69999998807907104f, 0.80000001192092896f));
    if((bi_0 < 0.0f))
    {
        bc_0 = vec3<f32>(0.05000000074505806f, 0.054999999701976776f, 0.070000000298023224f) + vec3<f32>(0.019999999552965164f, 0.019999999552965164f, 0.029999999329447746f) * vec3<f32>(uv_0.y);
    }
    else
    {
        var n_1 : vec3<f32> = (ro_1 + rd_1 * vec3<f32>(best_0) - bc_1) / vec3<f32>(br_0);
        var v_1 : vec3<f32> = - rd_1;
        var rough_1 : f32 = 0.94999998807907104f - 0.20999999344348907f * bi_0;
        if((bj_0 > 0.5f))
        {
            bc_0 = vec3<f32>(1.0f, 0.75999999046325684f, 0.34000000357627869f);
        }
        else
        {
            bc_0 = vec3<f32>(0.80000001192092896f, 0.11999999731779099f, 0.10000000149011612f);
        }
        var rr_0 : vec3<f32> = reflect(rd_1, n_1);
        bc_0 = pbrLight_0(n_1, v_1, sun_0, bc_0, rough_1, bj_0) * vec3<f32>(4.0f) + (mix(vec3<f32>(0.11999999731779099f, 0.11999999731779099f, 0.14000000059604645f), vec3<f32>(0.44999998807907104f, 0.55000001192092896f, 0.75f), vec3<f32>(saturate(rr_0.y * 0.5f + 0.5f))) + vec3<f32>(6.0f, 5.5f, 4.5f) * vec3<f32>(pow(saturate(dot(rr_0, sun_0)), 200.0f))) * fresnelSchlick_0(saturate(dot(n_1, v_1)), mix(vec3<f32>(0.039999999105930328f, 0.039999999105930328f, 0.039999999105930328f), bc_0, vec3<f32>(bj_0))) * vec3<f32>((1.0f - 0.60000002384185791f * rough_1)) / vec3<f32>((1.0f + 3.0f * (rough_1 * rough_1))) + bc_0 * vec3<f32>((1.0f - bj_0)) * vec3<f32>(0.059999998658895493f);
    }
    return vec4<f32>(gammaOut_0(tonemap_0(bc_0)), 1.0f);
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

